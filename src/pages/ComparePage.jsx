import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, X } from 'lucide-react'
import { COUNTRIES, MEDIANS, MIN_YEAR, THEME, THEMES, findCountry, fmtMillions, rankCountries } from '../lib/data'
import { useSettings } from '../lib/settings'

const MAX = 3
const SLOT_COLORS = ['#ff6115', '#1d1712', '#ffb38a']

const ROWS = [
  { label: 'No formal education', unit: '%', get: (r) => r.noEdu, year: (r) => r.noEduYear, median: () => MEDIANS.noEdu },
  { label: 'Primary-to-secondary enrolment gap', unit: ' pts', get: (r) => r.retGap, year: (r) => r.nerYear, median: () => MEDIANS.retGap },
  { label: 'Girls behind boys in secondary', unit: ' pts', get: (r) => (r.genderGap == null ? null : Math.max(0, r.genderGap)), year: (r) => r.genderYear ?? r.nerYear, median: () => MEDIANS.genderGap },
  { label: 'Learning-adjusted years', unit: ' yrs', get: (r) => r.lays, year: (r) => r.laysYear, median: () => MEDIANS.lays, digits: 1 },
  { label: 'Children out of school', get: (r) => r.oos, year: (r) => r.oosYear, format: fmtMillions },
]

export default function ComparePage() {
  const { weights } = useSettings()
  const [params, setParams] = useSearchParams()
  const ranked = useMemo(() => rankCountries(weights), [weights])

  const requested = (params.get('c') || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)
  const codes = (requested.length ? requested : ranked.slice(0, MAX).map((c) => c.iso3))
    .filter((code, i, all) => findCountry(code) && all.indexOf(code) === i)
    .slice(0, MAX)
  const picked = codes.map((code) => {
    const c = findCountry(code)
    const r = ranked.find((x) => x.iso3 === code)
    return { ...c, rank: r?.rank ?? null, score: r?.score ?? null, need: r?.need ?? null }
  })

  const save = (next) => setParams(next.length ? { c: next.join(',') } : {}, { replace: true })
  const change = (i, code) => save(codes.map((c, j) => (j === i ? code : c)))
  const remove = (i) => save(codes.filter((_, j) => j !== i))
  const add = () => {
    const next = ranked.find((c) => !codes.includes(c.iso3)) || COUNTRIES.find((c) => !codes.includes(c.iso3))
    if (next) save([...codes, next.iso3])
  }

  return (
    <>
      <section className="intro">
        <span className="eyebrow">Compare · side by side</span>
        <h1 className="title">Compare up to three countries</h1>
        <p className="lead">See how needs differ before deciding where support goes. Every value shows its year. Share this page's link to keep the same comparison.</p>
      </section>

      <section className="card pad" aria-labelledby="pick-title">
        <h2 id="pick-title" className="sr-only">Countries to compare</h2>
        <div className="toolbar">
          {codes.map((code, i) => (
            <div key={i} className="select-pill" style={{ paddingLeft: 12 }}>
              <span className="dot" style={{ background: SLOT_COLORS[i] }} aria-hidden="true" />
              <label className="sr-only" htmlFor={`cmp-${i}`}>Country {i + 1}</label>
              <select id={`cmp-${i}`} value={code} onChange={(e) => change(i, e.target.value)}>
                {COUNTRIES.map((c) => <option key={c.iso3} value={c.iso3} disabled={c.iso3 !== code && codes.includes(c.iso3)}>{c.name}</option>)}
              </select>
              {codes.length > 1 && (
                <button type="button" onClick={() => remove(i)} aria-label={`Remove ${findCountry(code).name}`} style={{ width: 36, height: 36, borderRadius: '50%', border: 0, background: 'transparent', color: 'var(--muted)', display: 'grid', placeItems: 'center' }}><X size={16} /></button>
              )}
            </div>
          ))}
          {codes.length < MAX && <button type="button" className="btn" onClick={add}><Plus size={16} aria-hidden="true" />Add country</button>}
        </div>
      </section>

      {picked.length > 0 && (
        <>
          <section className="idx-cards" aria-label="Priority Index">
            {picked.map((c, i) => (
              <div key={c.iso3} className="card idx-card" style={{ '--c': SLOT_COLORS[i] }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                  <h3>{c.name}</h3>
                  <span className="sub" style={{ fontWeight: 600 }}>{c.rank ? `Rank ${c.rank} of ${ranked.length}` : 'Not ranked'}</span>
                </div>
                <span className="kv">{c.score ?? <span className="dim">—</span>}{c.score != null && <small> / 100</small>}</span>
                {c.need ? <span className="chip need" style={{ alignSelf: 'flex-start' }}>Largest need: {THEME[c.need].label.toLowerCase()}</span> : <span className="kl">Fewer than 3 themes from {MIN_YEAR} or later</span>}
                <Link to={`/country/${c.iso3}`} style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>Open profile →</Link>
              </div>
            ))}
          </section>

          <section className="card pad stack" aria-labelledby="need-title" style={{ gap: 18 }}>
            <div className="card-head">
              <div className="stack" style={{ gap: 4 }}>
                <h2 id="need-title" className="h2">Need by theme</h2>
                <p className="sub">0 to 100 across the 56 countries. Longer bars mean greater need.</p>
              </div>
              <div className="legend">
                {picked.map((c, i) => <span key={c.iso3}><span className="dot" style={{ background: SLOT_COLORS[i] }} />{c.name}</span>)}
              </div>
            </div>
            {THEMES.map((t) => (
              <div key={t.key} style={{ display: 'grid', gridTemplateColumns: 'minmax(110px, 160px) 1fr', gap: '8px 16px', alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14 }}><span className="dot" style={{ background: t.color }} />{t.long}</span>
                <div className="stack" style={{ gap: 6 }}>
                  {picked.map((c, i) => {
                    const v = c.themes[t.key]
                    return (
                      <div key={c.iso3} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="bar-track" style={{ height: 14 }} role="img" aria-label={`${c.name}: ${v === null ? 'no data' : Math.round(v)}`}>
                          {v !== null && <span className="bar-fill" style={{ width: `${v}%`, background: SLOT_COLORS[i] }} />}
                        </span>
                        <strong style={{ width: 52, textAlign: 'right', fontSize: 14, color: v === null ? 'var(--muted)' : 'var(--ink)' }}>{v === null ? 'no data' : Math.round(v)}</strong>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </section>

          <section className="card" aria-labelledby="raw-title" style={{ padding: '22px 0 8px' }}>
            <div className="stack" style={{ padding: '0 22px 14px', gap: 4 }}>
              <h2 id="raw-title" className="h2">The figures behind it</h2>
              <p className="sub">Latest values from 2010 or later, with their year. Medians are across the 56 countries.</p>
            </div>
            <div className="table-wrap">
              <table className="data cmp-figures" style={{ minWidth: 640 }}>
                <thead>
                  <tr>
                    <th scope="col">Indicator</th>
                    {picked.map((c, i) => <th key={c.iso3} scope="col" className="num"><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span className="dot" style={{ width: 8, height: 8, background: SLOT_COLORS[i] }} />{c.name}</span></th>)}
                    <th scope="col" className="num">Median</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" style={{ background: 'none', border: 0, borderBottom: '1px solid var(--line-soft)', color: 'var(--ink)', fontSize: 14, fontWeight: 600, whiteSpace: 'normal' }}>{row.label}</th>
                      {picked.map((c) => <td key={c.iso3} className="num">{fmt(row, c.raw)}</td>)}
                      <td className="num" style={{ color: 'var(--muted)' }}>{row.median && row.median() != null ? `${row.digits ? row.median().toFixed(row.digits) : Math.round(row.median())}${row.unit || ''}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  )
}

function fmt(row, raw) {
  const v = row.get(raw)
  if (v == null || Number.isNaN(v)) return <span style={{ color: 'var(--muted)' }}>—</span>
  const text = row.format ? row.format(v) : `${row.digits ? v.toFixed(row.digits) : Math.round(v)}${row.unit || ''}`
  const y = row.year(raw)
  return <>{text}{y ? <span className="src">{y}</span> : null}</>
}
