// Talks to the Edu-pulse backend. Every call falls back gracefully so the
// demo keeps working when the backend is down or not configured.
// Contract: docs/API_CONTRACT.md
import { BUNDLED } from './data'
import { adaptCountry, adaptDataset } from './adapt'

const BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
export const apiEnabled = Boolean(BASE)

const TIMEOUT_MS = 10000

async function request(path, { method = 'GET', body, signal } = {}) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  signal?.addEventListener('abort', () => ctrl.abort())
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      signal: ctrl.signal,
      headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) throw new Error(`${method} ${path} returned ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

function isDataset(d) {
  return d && Array.isArray(d.countries) && d.countries.length > 0 &&
    d.countries.every((c) => c.iso3 && c.name && c.themes && c.raw) && d.medians && d.coverage && Number.isFinite(d.minYear)
}

// Returns { dataset, source: 'api' | 'bundled', error? }
export async function loadDataset() {
  if (!apiEnabled) return { dataset: BUNDLED, source: 'bundled' }
  try {
    const records = await request('/api/countries')
    const data = adaptDataset(records, { source: 'Edu-pulse API (data_prep/build_index.py)' })
    if (!isDataset(data)) throw new Error('The countries response is missing required fields')
    return { dataset: data, source: 'api' }
  } catch (error) {
    console.warn('[edu-pulse] Using bundled data:', error.message)
    return { dataset: BUNDLED, source: 'bundled', error: error.message }
  }
}

// Returns { text, ai, source } for a country's brief, or null if unavailable.
// Same-site serverless function: GET /api/brief?iso3=XXX -> { brief, source }
// source: "claude" or "cache" (AI-written), "fallback" (template, not AI)
export async function fetchBrief(iso3, signal) {
  try {
    const res = await fetch(`/api/brief?iso3=${encodeURIComponent(iso3)}`, {
      signal,
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    const data = await res.json()
    const text = typeof data?.brief === 'string' ? data.brief.trim() : ''
    if (!text || data.source === 'fallback') return null
    return { text, ai: true, source: 'ai' }
  } catch {
    return null
  }
}
// GET /api/health -> { ok: true }. Returns { ok, ms } or { ok: false, error }.
export async function fetchHealth(signal) {
  if (!apiEnabled) return { ok: false, error: 'No backend configured (VITE_API_URL is empty)' }
  const start = performance.now()
  try {
    const data = await request('/api/health', { signal })
    return { ok: data?.ok === true, ms: Math.round(performance.now() - start) }
  } catch (error) {
    return { ok: false, error: error.message }
  }
}

// GET /api/countries/:iso3 -> one country record, adapted. Null if unavailable.
export async function fetchCountry(iso3, signal) {
  if (!apiEnabled) return null
  try {
    return adaptCountry(await request(`/api/countries/${encodeURIComponent(iso3)}`, { signal }))
  } catch {
    return null
  }
}

export const API_BASE = BASE
