// Country data and the Priority Index.
// The dataset comes from public/data/countries.json (see lib/api.js) or, as a fallback, the bundled
// copy of the backend's countries.json (built by data_prep/build_index.py in the
// team repo). Refresh it from the repo rather than editing it by hand.
// The app sets the dataset once at start-up (see DataGate in App.jsx); these
// exports are live bindings, so every screen reads the loaded data.
import backendRecords from '../data/countries.json'
import { adaptDataset } from './adapt'

// Bundled copy of the backend's data (backend/src/data/countries.json in the team repo).
const bundled = adaptDataset(backendRecords)

export let DATA = bundled
export let COUNTRIES = bundled.countries
export let MEDIANS = bundled.medians
export let COVERAGE = bundled.coverage
export let MIN_YEAR = bundled.minYear
export const MIN_THEMES = 3
export const BUNDLED = bundled

export function setDataset(dataset) {
  DATA = dataset
  COUNTRIES = dataset.countries
  MEDIANS = dataset.medians
  COVERAGE = dataset.coverage
  MIN_YEAR = dataset.minYear
}

// Optional extras the backend or analyst may add to each country:
//   cluster:  { id, label, description? }       from k-means or similar
//   forecast: { method, points: [[year, value, low, high], ...] }
export const hasClusters = () => COUNTRIES.some((c) => c.cluster && c.cluster.label)

// The label used for a country's profile: its cluster when we have one,
// otherwise the theme with the highest need.
export function profileOf(country) {
  if (country.cluster && country.cluster.label) return { key: `c:${country.cluster.id ?? country.cluster.label}`, label: country.cluster.label, source: 'cluster' }
  const k = largestNeed(country)
  return k ? { key: k, label: THEME[k].need, source: 'rule' } : { key: 'none', label: '—', source: 'rule' }
}

export const THEMES = [
  { key: 'a', label: 'Access', long: 'Basic access', need: 'Access gap', color: '#ff6115' },
  { key: 'r', label: 'Retention', long: 'Retention to secondary', need: 'Retention gap', color: '#1d1712' },
  { key: 'l', label: 'Learning', long: 'Learning quality', need: 'Learning gap', color: '#ff9a5c' },
  { key: 'g', label: 'Gender', long: 'Gender parity', need: 'Gender gap', color: '#ffc7a3' },
]
export const THEME = Object.fromEntries(THEMES.map((t) => [t.key, t]))
export const DEFAULT_WEIGHTS = { a: 25, r: 25, l: 25, g: 25 }

export const REGIONS = [
  { key: 'all', label: 'All regions' },
  { key: 'Sub-Saharan Africa', label: 'Sub-Saharan Africa' },
  { key: 'South Asia', label: 'South Asia' },
]

const keys = ['a', 'r', 'l', 'g']

export function themeCount(country) {
  return keys.filter((k) => country.themes[k] !== null).length
}

export function isRankable(country) {
  return themeCount(country) >= MIN_THEMES
}

// Weighted average of the themes this country has data for (unrounded).
export function exactScore(country, weights) {
  let num = 0
  let den = 0
  keys.forEach((k) => {
    const v = country.themes[k]
    if (v !== null) { num += v * weights[k]; den += weights[k] }
  })
  return den ? num / den : 0
}

export function scoreOf(country, weights) {
  return Math.round(exactScore(country, weights))
}

export function largestNeed(country) {
  let best = null
  keys.forEach((k) => {
    const v = country.themes[k]
    if (v !== null && (best === null || v > country.themes[best])) best = k
  })
  return best
}

// Each theme's share of the weighted score, in whole percent.
export function contributions(country, weights) {
  const parts = keys
    .filter((k) => country.themes[k] !== null)
    .map((k) => ({ key: k, value: country.themes[k] * weights[k] }))
  const total = parts.reduce((s, p) => s + p.value, 0)
  return parts
    .map((p) => ({ ...THEME[p.key], share: total ? Math.round((p.value / total) * 100) : 0 }))
    .sort((x, y) => y.share - x.share)
}

// Ranks every rankable country (optionally within one region).
export function rankCountries(weights, region = 'all') {
  return COUNTRIES
    .filter(isRankable)
    .filter((c) => region === 'all' || c.region === region)
    .map((c) => {
      const exact = exactScore(c, weights)
      return { ...c, exact, score: Math.round(exact), need: largestNeed(c), profile: profileOf(c) }
    })
    .sort((x, y) => y.exact - x.exact || x.name.localeCompare(y.name))
    .map((c, i) => ({ ...c, rank: i + 1 }))
}

export function findCountry(iso3) {
  return COUNTRIES.find((c) => c.iso3 === String(iso3).toUpperCase()) || null
}

// Linear trend over out-of-school counts from MIN_YEAR on. Needs 3+ points.
export function trendProjection(series, years = [2025, 2030]) {
  const pts = series.filter(([y]) => y >= MIN_YEAR)
  if (pts.length < 3) return null
  const n = pts.length
  const mx = pts.reduce((s, [y]) => s + y, 0) / n
  const my = pts.reduce((s, [, v]) => s + v, 0) / n
  const sxx = pts.reduce((s, [y]) => s + (y - mx) ** 2, 0)
  if (!sxx) return null
  const slope = pts.reduce((s, [y, v]) => s + (y - mx) * (v - my), 0) / sxx
  return {
    from: pts[0][0],
    to: pts[n - 1][0],
    points: years.map((y) => [y, Math.max(0, Math.round(my + slope * (y - mx)))]),
  }
}

// Plain-language source text for a theme cell (shown on hover and to screen readers).
export function themeSource(country, key) {
  const r = country.raw
  if (key === 'a') return r.noEdu != null ? `No formal education: ${r.noEdu}% (${r.noEduYear})` : 'No recent data'
  if (key === 'r') return r.retGap != null ? (r.primNER != null ? `Primary ${r.primNER}% vs secondary ${r.secNER}% net enrolment (${r.nerYear})` : `Primary minus secondary net enrolment: ${r.retGap.toFixed(1)} pts (${r.nerYear})`) : `No enrolment data from ${MIN_YEAR} or later`
  if (key === 'l') return r.lays != null ? `${r.lays.toFixed(1)} learning-adjusted years (${r.laysYear})` : 'No recent data'
  if (key === 'g') {
    if (r.genderGap == null) return `No enrolment data from ${MIN_YEAR} or later`
    return r.genderGap > 0 ? `Girls ${r.genderGap.toFixed(1)} pts behind boys in secondary (${r.genderYear ?? r.nerYear})` : `No gap against girls in secondary (${r.genderYear ?? r.nerYear})`
  }
  return ''
}

export function fmtInt(n) {
  return Math.max(0, Math.floor(n)).toLocaleString('en-US')
}

export function fmtMillions(n) {
  if (n == null) return '—'
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  if (n >= 1e3) return `${Math.round(n / 1e3)}K`
  return String(n)
}

export function initials(name) {
  return name.split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}
