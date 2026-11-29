// Converts the backend's country records (GET /api/countries, the same file as
// data/processed/countries.json written by data_prep/build_index.py) into the
// shape the screens use. Keep this the only place that knows the backend format.

const THEME_KEY = { access: 'a', retention: 'r', learning: 'l', gender: 'g' }

const num = (v) => (v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v))

export function adaptCountry(c) {
  const t = c.themes || {}
  const themes = {}
  Object.entries(THEME_KEY).forEach(([name, key]) => { themes[key] = num(t[name]?.score) })

  const raw = {}
  if (num(t.access?.value) !== null) { raw.noEdu = num(t.access.value); raw.noEduYear = t.access.year }
  if (num(t.retention?.value) !== null) { raw.retGap = num(t.retention.value); raw.nerYear = t.retention.year }
  if (num(t.gender?.value) !== null) { raw.genderGap = num(t.gender.value); raw.genderYear = t.gender.year; raw.nerYear = raw.nerYear ?? t.gender.year }
  if (num(t.learning?.value) !== null) { raw.lays = num(t.learning.value); raw.laysYear = t.learning.year }
  const latest = c.out_of_school?.latest
  if (latest && num(latest.value) !== null) { raw.oos = num(latest.value); raw.oosYear = latest.year }

  return {
    iso3: c.iso3,
    name: c.country || c.name || c.iso3,
    region: c.region,
    themes,
    raw,
    oosSeries: (c.out_of_school?.trend || []).map((p) => [p.year, p.value]).filter(([y, v]) => Number.isFinite(y) && Number.isFinite(v)),
    themesAvailable: Number.isFinite(c.themes_available) ? c.themes_available : Object.values(themes).filter((v) => v !== null).length,
    backend: { priorityIndex: num(c.priority_index), rank: c.rank ?? null, profile: c.profile ?? null, largestNeed: c.largest_need ?? null },
    ...(c.cluster ? { cluster: c.cluster } : {}),
    ...(c.forecast ? { forecast: c.forecast } : {}),
  }
}

export function adaptDataset(records, { source = 'Education track datasets (data_prep/build_index.py)', generatedAt } = {}) {
  if (!Array.isArray(records) || !records.length) throw new Error('Expected a non-empty list of countries')
  const countries = records.map(adaptCountry).filter((c) => c.iso3 && c.region)
  const m = records.find((r) => r.regional_median)?.regional_median || {}
  const count = (fn) => countries.filter(fn).length
  return {
    generatedAt: generatedAt || null,
    minYear: 2010,
    source,
    medians: { noEdu: num(m.access), retGap: num(m.retention), lays: num(m.learning), genderGap: num(m.gender) },
    coverage: {
      noEdu: count((c) => c.themes.a !== null),
      enrolment: count((c) => c.themes.r !== null),
      lays: count((c) => c.themes.l !== null),
      oos: count((c) => c.raw.oos != null),
      total: countries.length,
    },
    flags: countries.filter((c) => c.raw.oos > 30_000_000).map((c) => ({ iso3: c.iso3, note: `${c.name} shows ${Math.round(c.raw.oos / 1e6)}M children out of school in ${c.raw.oosYear}, which looks like an outlier. Check it at the source.` })),
    countries: countries.sort((x, y) => x.name.localeCompare(y.name)),
  }
}
