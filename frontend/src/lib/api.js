// Talks to the Edu-Pulse data and brief endpoints. Every call falls back
// gracefully so the demo keeps working when they're missing or down.
//
// Architecture (same Vercel project as this frontend):
//   raw CSVs -> data_prep/build_index.py -> public/data/countries.json -> this app
//   GET /api/brief?iso3=XXX  (serverless function in api/brief.mjs) -> { brief }
//
// VITE_API_URL is optional. Leave it empty to use the same origin as the site;
// set it only to point a local build at a deployed copy, e.g. a Vercel preview.
// Contract: docs/API_CONTRACT.md
import { BUNDLED } from './data'
import { adaptDataset } from './adapt'

const BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
export const API_BASE = BASE || (typeof window !== 'undefined' ? window.location.origin : '')
export const DATA_PATH = '/data/countries.json'
export const BRIEF_PATH = '/api/brief'

const TIMEOUT_MS = 20000

async function getJson(path, signal) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  signal?.addEventListener('abort', () => ctrl.abort())
  try {
    const res = await fetch(`${BASE}${path}`, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`GET ${path} returned ${res.status}`)
    // A missing file or function can come back as the app's index.html; treat that as missing.
    if (!(res.headers.get('content-type') || '').includes('json')) throw new Error(`GET ${path} didn't return JSON`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

function isDataset(d) {
  return d && Array.isArray(d.countries) && d.countries.length > 0 &&
    d.countries.every((c) => c.iso3 && c.name && c.themes && c.raw) && d.medians && d.coverage && Number.isFinite(d.minYear)
}

// Returns { dataset, source: 'live' | 'bundled', error? }
export async function loadDataset() {
  try {
    const records = await getJson(DATA_PATH)
    const data = adaptDataset(records, { source: 'countries.json from data_prep/build_index.py' })
    if (!isDataset(data)) throw new Error('countries.json is missing required fields')
    return { dataset: data, source: 'live' }
  } catch (error) {
    console.warn('[edu-pulse] Using bundled data:', error.message)
    return { dataset: BUNDLED, source: 'bundled', error: error.message }
  }
}

// GET /api/brief?iso3=XXX -> { brief, source? }  (source: "ai" | "fallback", optional)
// Returns { text, ai, source }, or null when the function isn't there or returns no text.
export async function fetchBrief(iso3, signal) {
  const data = await getJson(`${BRIEF_PATH}?iso3=${encodeURIComponent(iso3)}`, signal)
  const text = typeof data?.brief === 'string' ? data.brief : data?.text
  if (typeof text !== 'string' || !text.trim()) return null
  return { text: text.trim(), ai: data.source !== 'fallback', source: data.source ?? 'ai' }
}
