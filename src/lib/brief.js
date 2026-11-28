// Country briefs.
// If VITE_BRIEF_API_URL is set, the backend writes the brief with an AI model.
// The AI key lives on the server only and the model may only use the figures we send.
// Without the backend, the app drafts the same brief from a template so the demo
// still works. The UI says which one the reader is looking at.
import { MEDIANS, THEME, fmtMillions } from './data'

const FOCUS = {
  a: 'learning spaces closer to home and reusable starter kits for first-time learners',
  r: 'retention support in the last primary and first secondary years, with reusable kits that stay with the school',
  l: 'reusable literacy and numeracy kits in the early grades, with simple teacher guides',
  g: 'girls-focused support for the move into secondary school',
}

// Returns paragraphs as arrays of segments: { text } or { text, year }.
export function draftBrief(country, rankInfo) {
  const r = country.raw
  const p1 = []
  if (rankInfo) p1.push({ text: `${country.name} ranks ${ordinal(rankInfo.rank)} of ${rankInfo.total} countries with your current weights. ` })
  const need = rankInfo?.need
  if (need) p1.push({ text: `Its largest need is ${THEME[need].label.toLowerCase()}. ` })
  if (r.lays != null) {
    p1.push({ text: `Children get ${r.lays.toFixed(1)} learning-adjusted years of school`, year: r.laysYear })
    p1.push({ text: `, against a regional median of ${MEDIANS.lays.toFixed(1)}. ` })
  }
  if (r.primNER != null) {
    p1.push({ text: `${Math.round(r.primNER)}% of primary-age children are in primary school, but only ${Math.round(r.secNER)}% of secondary-age children are in secondary`, year: r.nerYear })
    p1.push({ text: '. ' })
    if (r.genderGap > 0) {
      p1.push({ text: `Girls trail boys there by ${Math.round(r.genderGap)} points`, year: r.nerYear })
      p1.push({ text: '. ' })
    }
  }
  if (r.noEdu != null) {
    p1.push({ text: `${Math.round(r.noEdu)}% of people have no formal education`, year: r.noEduYear })
    p1.push({ text: '. ' })
  }
  if (r.oos != null) {
    const girls = Math.round((r.oosF / r.oos) * 100)
    p1.push({ text: `${fmtMillions(r.oos)} children are out of school, ${girls}% of them girls`, year: r.oosYear })
    p1.push({ text: '.' })
  }
  const ranked = Object.entries(country.themes).filter(([, v]) => v !== null).sort((a, b) => b[1] - a[1]).map(([k]) => k)
  const focus = ranked.slice(0, 2).map((k) => FOCUS[k])
  const p2 = [{ text: 'Suggested focus: ', strong: true }, { text: focus.length > 1 ? `${focus[0]}, plus ${focus[1]}.` : `${focus[0] || 'improving data coverage first'}.` }]
  return [p1, p2]
}

export async function fetchAiBrief(country, rankInfo, signal) {
  const url = import.meta.env.VITE_BRIEF_API_URL?.trim()
  if (!url) return null
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      iso3: country.iso3,
      name: country.name,
      region: country.region,
      rank: rankInfo?.rank,
      total: rankInfo?.total,
      largestNeed: rankInfo?.need ? THEME[rankInfo.need].label : null,
      figures: country.raw,
      medians: MEDIANS,
    }),
  })
  if (!res.ok) throw new Error(`Brief service returned ${res.status}`)
  const data = await res.json()
  return typeof data.text === 'string' ? data.text : null
}

export function briefToText(paragraphs) {
  return paragraphs.map((p) => p.map((s) => s.text + (s.year ? ` (${s.year})` : '')).join('')).join('\n\n')
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}
