import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Search } from 'lucide-react'
import { COUNTRIES, COVERAGE, MIN_YEAR, REGIONS, THEMES, hasClusters, rankCountries, themeSource } from '../lib/data'
import { useSettings } from '../lib/settings'
import { Donut, HeatCell } from '../components/Charts'


export default function WherePage() {
  const { weights } = useSettings()
  const [params, setParams] = useSearchParams()
  const region = params.get('region') || 'all'
  const need = params.get('need') || 'all'
  const q = params.get('q') || ''
  const [showAll, setShowAll] = useState(false)

  const setParam = (key, value, fallback) => {
    const next = new URLSearchParams(params)
    if (!value || value === fallback) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const ranked = useMemo(() => rankCountries(weights, region), [weights, region])
  const overall = useMemo(() => rankCountries(weights), [weights])
  const query = q.trim().toLowerCase()
  const clusters = hasClusters()
  const profileLabel = clusters ? 'Profile' : 'Largest need'
  const options = useMemo(() => {
    const seen = new Map()
    overall.forEach((c) => { if (!seen.has(c.profile.key)) seen.set(c.profile.key, c.profile.label) })
    return [{ key: 'all', label: 'Any' }, ...[...seen].map(([key, label]) => ({ key, label })).sort((x, y) => x.label.localeCompare(y.label))]
  }, [overall])
  const matches = ranked.filter((c) => (need === 'all' || c.profile.key === need) && (!query || c.name.toLowerCase().includes(query)))
  const filtered = need !== 'all' || query
  const rows = showAll || filtered ? matches : matches.slice(0, 12)

  const topNeed = useMemo(() => {
    const counts = {}
    overall.slice(0, 5).forEach((c) => { counts[c.profile.label] = (counts[c.profile.label] || 0) + 1 })
    return Object.keys(counts).sort((x, y) => counts[y] - counts[x])[0] || '—'
  }, [overall])

  const unrankedSA = COUNTRIES.filter((c) => c.region === 'South Asia' && !overall.some((r) => r.iso3 === c.iso3))
  const top = overall[0]

  return (
    <>
      <section className="intro">
        <span className="eyebrow">Where · priority ranking</span>
        <h1 className="title">Where support will do the most good</h1>
        <p className="lead">{COVERAGE.total} countries in Sub-Saharan Africa and South Asia, ranked by need across <strong>access</strong>, <strong>retention</strong>, <strong>learning</strong> and <strong>gender parity</strong>. Change the weights to match your priorities.</p>
      </section>

      <section className="kpis" aria-label="Summary">
        <div className="kpi"><span className="kv">{overall.length}<span className="dim">/{COVERAGE.total}</span></span><span className="kl">countries ranked, with 3 or more of the 4 themes from {MIN_YEAR} or later</span></div>
        <div className="kpi"><span className="kv">{top?.score ?? '—'}</span><span className="kl"><strong>{top?.name}</strong> ranks first with your current weights</span></div>
        <div className="kpi"><span className="kv text">{topNeed}</span><span className="kl">most common {profileLabel.toLowerCase()} among the top 5</span></div>
        <div className="kpi"><span className="kv">{unrankedSA.length}</span><span className="kl">South Asian countries can't be ranked yet: {unrankedSA.map((c) => c.name).join(', ')}</span></div>
      </section>

      <div className="row">
        <WeightsPanel />

        <section className="card grow" aria-labelledby="rank-title" style={{ padding: '22px 0 14px' }}>
          <div className="card-head" style={{ padding: '0 22px 16px' }}>
            <div className="stack" style={{ gap: 4 }}>
              <h2 id="rank-title" className="h2">Priority ranking</h2>
              <p className="sub">Need from 0 to 100, scaled across all {COVERAGE.total} countries. Hover a cell for its value and year.</p>
            </div>
            <NeedScale />
          </div>

          <div className="toolbar" style={{ padding: '0 22px 16px' }}>
            <div className="seg" role="group" aria-label="Filter by region">
              {REGIONS.map((r) => (
                <button key={r.key} type="button" aria-pressed={region === r.key} onClick={() => setParam('region', r.key, 'all')}>{r.label}</button>
              ))}
            </div>
            <label className="select-pill">{profileLabel}
              <select value={need} onChange={(e) => setParam('need', e.target.value, 'all')}>
                {options.map((n) => <option key={n.key} value={n.key}>{n.label}</option>)}
              </select>
            </label>
            <label className="search">
              <Search size={17} aria-hidden="true" />
              <span className="sr-only">Search countries</span>
              <input type="search" value={q} placeholder="Search country…" onChange={(e) => setParam('q', e.target.value, '')} />
            </label>
            <span role="status" style={{ fontSize: 13, color: 'var(--text-2)' }}>{matches.length} of {ranked.length} countries</span>
          </div>

          {matches.length === 0 ? (
            <div className="empty">
              <strong style={{ fontSize: 17 }}>No countries match these filters</strong>
              <span className="sub">Try another region or need, or clear the search.</span>
              <button type="button" className="btn primary" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data" style={{ minWidth: 840 }}>
                <caption className="sr-only">Countries ranked by Priority Index</caption>
                <thead>
                  <tr>
                    <th scope="col">Rank</th>
                    <th scope="col">Country</th>
                    <th scope="col">Priority Index</th>
                    <th scope="col">{profileLabel}</th>
                    {THEMES.map((t) => <th key={t.key} scope="col" className="center">{t.label}</th>)}
                    <th scope="col"><span className="sr-only">Open</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.iso3}>
                      <td style={{ fontWeight: 700 }}>{c.rank}</td>
                      <td><Link to={`/country/${c.iso3}`} style={{ color: 'var(--ink)', textDecoration: 'none' }}><strong style={{ fontWeight: 600 }}>{c.name}</strong></Link><div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.region}</div></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 170 }}>
                          <strong style={{ width: 28, fontSize: 16 }}>{c.score}</strong>
                          <span className="bar-track"><span className="bar-fill" style={{ width: `${c.score}%` }} /></span>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{c.profile.label}</td>
                      {THEMES.map((t) => <td key={t.key}><HeatCell value={c.themes[t.key]} title={themeSource(c, t.key)} /></td>)}
                      <td><Link className="icon-link" to={`/country/${c.iso3}`} aria-label={`Open ${c.name}`}><ArrowUpRight size={16} aria-hidden="true" /></Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="card-head" style={{ padding: '14px 22px 0', alignItems: 'center' }}>
            <span className="sub">Hatched cells have no data from {MIN_YEAR} or later.</span>
            {!filtered && matches.length > 12 && (
              <button type="button" className="btn ghost" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show top 12' : `Show all ${matches.length}`}</button>
            )}
          </div>
        </section>
      </div>
    </>
  )
}

function WeightsPanel() {
  const { weights, setWeight, resetWeights, isDefault } = useSettings()
  const total = THEMES.reduce((s, t) => s + weights[t.key], 0)
  const pct = (k) => (total ? Math.round((weights[k] / total) * 100) : 0)
  const lead = [...THEMES].sort((x, y) => weights[y.key] - weights[x.key])[0]
  const equal = THEMES.every((t) => weights[t.key] === weights.a)
  const parts = THEMES.map((t) => ({ ...t, share: pct(t.key) }))

  return (
    <section className="card pad side stack" aria-labelledby="w-title" style={{ gap: 18 }}>
      <div className="card-head" style={{ alignItems: 'flex-start' }}>
        <div className="stack" style={{ gap: 4 }}>
          <h2 id="w-title" className="h2">Index weights</h2>
          <p className="sub">A policy choice, not a fact.</p>
        </div>
        <button type="button" className="btn ghost" onClick={resetWeights} disabled={isDefault}>Reset</button>
      </div>
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <Donut parts={parts} label={`Weights: ${parts.map((p) => `${p.label} ${p.share}%`).join(', ')}`}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <strong style={{ fontSize: 30 }}>{equal ? 25 : pct(lead.key)}%</strong>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{total === 0 ? 'No weights set' : equal ? 'Equal weights' : `${lead.label} leads`}</span>
          </span>
        </Donut>
      </div>
      {THEMES.map((t) => (
        <div key={t.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
            <label htmlFor={`w-${t.key}`} style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <span className="dot" style={{ background: t.color }} />{t.long}
            </label>
            <span style={{ color: 'var(--text-2)' }}>{pct(t.key)}%</span>
          </div>
          <input id={`w-${t.key}`} type="range" min="0" max="100" value={weights[t.key]} onChange={(e) => setWeight(t.key, Number(e.target.value))} aria-valuetext={`${pct(t.key)} percent of the index`} />
        </div>
      ))}
      <div className="callout" style={{ fontSize: 13, padding: '12px 14px' }}>The index averages the themes each country has data for, using these weights. Every screen uses the same weights.</div>
    </section>
  )
}

function NeedScale() {
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)' }}>
      <span>Lower need</span>
      <span style={{ width: 22, height: 14, borderRadius: 4, background: 'var(--hatch)', border: '1px solid var(--line)' }} />
      {['#f3ebdd', '#e6cfa0', '#c8a15a', '#8a6420'].map((c) => <span key={c} style={{ width: 22, height: 14, borderRadius: 4, background: c }} />)}
      <span>Higher</span>
    </div>
  )
}
