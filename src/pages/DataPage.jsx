import { useEffect, useState } from 'react'
import { COUNTRIES, COVERAGE, DATA, MIN_THEMES, MIN_YEAR, rankCountries, DEFAULT_WEIGHTS } from '../lib/data'
import { API_BASE, apiEnabled, fetchHealth } from '../lib/api'

const SOURCES = [
  { file: 'basic_edu_share', what: 'Share of people with no formal education', years: `Latest from ${MIN_YEAR} or later`, n: COVERAGE.noEdu, use: 'Access theme' },
  { file: 'gender_edu_gap', what: 'Net enrolment, primary and secondary, by sex', years: `Latest from ${MIN_YEAR} or later`, n: COVERAGE.enrolment, use: 'Retention and gender themes' },
  { file: 'learning_adjusted_years', what: 'Learning-adjusted years of schooling', years: `Latest from ${MIN_YEAR} or later`, n: COVERAGE.lays, use: 'Learning theme' },
  { file: 'out_of_school_children', what: 'Children out of school, by sex', years: `Latest from ${MIN_YEAR} or later`, n: COVERAGE.oos, use: 'Scale, shown alongside the index but not part of it' },
]

const CAN = [
  ['Which countries need help most?', true],
  ['Where is the gap between access and learning worst?', true],
  ['Where are girls furthest behind?', true],
  ['Which school needs help?', false],
  ['Which student will drop out?', false],
]

export default function DataPage() {
  const ranked = rankCountries(DEFAULT_WEIGHTS)
  const unranked = COUNTRIES.filter((c) => !ranked.some((r) => r.iso3 === c.iso3))
  const unrankedSA = unranked.filter((c) => c.region === 'South Asia')

  return (
    <>
      <section className="intro">
        <span className="eyebrow">Data and limits</span>
        <h1 className="title">What we use, how we score it, and what it can't tell you</h1>
        <p className="lead">Edu-pulse uses only the four country-level datasets from the Education track. Every number shows its year, and enrolment and out-of-school values older than {MIN_YEAR} are left out.</p>
      </section>

      <ApiStatus />

      <section className="card" aria-labelledby="src-title" style={{ padding: '22px 0 8px' }}>
        <div style={{ padding: '0 22px 14px' }}><h2 id="src-title" className="h2">Sources</h2><p className="sub">{DATA.source}{DATA.generatedAt ? `. Built ${DATA.generatedAt}` : ''}.</p></div>
        <div className="table-wrap">
          <table className="data" style={{ minWidth: 820 }}>
            <thead><tr><th scope="col">Dataset</th><th scope="col">What it measures</th><th scope="col">Years used</th><th scope="col" className="num">Countries (of {COVERAGE.total})</th><th scope="col">Used for</th></tr></thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.file}><td><code>{s.file}</code></td><td>{s.what}</td><td>{s.years}</td><td className="num"><span className="cov"><span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${(s.n / COVERAGE.total) * 100}%` }} /></span><strong>{s.n}</strong></span></td><td>{s.use}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="row">
        <section className="card pad half stack" aria-labelledby="m-title" style={{ gap: 14 }}>
          <h2 id="m-title" className="h2">How the Priority Index works</h2>
          <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, lineHeight: 1.55, color: 'var(--body)' }}>
            <li><strong>Four themes, each scaled from 0 to 100</strong> across all {COVERAGE.total} Sub-Saharan African and South Asian countries. 100 is the greatest need.</li>
            <li><strong>Access:</strong> share with no formal education. <strong>Retention:</strong> primary minus secondary net enrolment. <strong>Learning:</strong> learning-adjusted years, reversed. <strong>Gender:</strong> how far girls trail boys in secondary enrolment.</li>
            <li><strong>The index</strong> is the weighted average of the themes a country has data for. Weights start equal, and planners can change them on the Where screen.</li>
            <li><strong>Ranking needs {MIN_THEMES} or more themes.</strong> That gives {ranked.length} of the {COVERAGE.total} countries.</li>
          </ol>
          <div className="callout" style={{ fontSize: 14 }}><strong>Largest need</strong> is the theme with the highest score for that country. Country groups from k-means clustering will replace this rule once they're built.</div>
        </section>

        <section className="card half" aria-labelledby="can-title" style={{ padding: '22px 0 8px' }}>
          <div style={{ padding: '0 22px 12px' }}><h2 id="can-title" className="h2">What this data can and can't tell you</h2></div>
          <table className="data">
            <tbody>
              {CAN.map(([q, ok]) => <tr key={q}><td>{q}</td><td style={{ textAlign: 'right' }}>{ok ? <span className="yes">Yes</span> : <span className="no">No</span>}</td></tr>)}
            </tbody>
          </table>
        </section>
      </div>

      <div className="row stretch">
        <section className="callout coral half" aria-labelledby="g-title">
          <h2 id="g-title">Known gaps</h2>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
            <li>{unranked.length} countries can't be ranked yet, including {unrankedSA.length} of 8 in South Asia ({unrankedSA.map((c) => c.name).join(', ')}).</li>
            <li>Out-of-school figures are counts, not rates, so large countries look worse than they are.</li>
            {DATA.flags.map((f) => <li key={f.iso3}>{f.note}</li>)}
            <li>Enrolment years run from {MIN_YEAR} to 2019, so countries aren't all compared on the same year.</li>
          </ul>
        </section>
        <section className="callout sage half" aria-labelledby="n-title">
          <h2 id="n-title">Next: data and roadmap</h2>
          <p><strong>Optional data additions:</strong> UNESCO UIS and World Bank out-of-school rates, the primary-to-secondary progression rate, expected years of school and spending per student. They'd fill the gaps on the left.</p>
          <p><strong>Phase 2:</strong> a school-level early-warning system, built with a ministry using its own school records. It's not part of this prototype, because the global data can't identify schools or students.</p>
        </section>
      </div>
    </>
  )
}

const ENDPOINTS = [
  ['GET /api/health', 'Checks the backend is up', 'Shown here'],
  ['GET /api/countries', 'All 56 countries with theme scores, values, years and out-of-school trends', 'Where, Compare, What to do, this page'],
  ['GET /api/countries/:iso3', 'One country, refreshed when you open its profile', 'Why (country profile)'],
  ['GET /api/brief/:iso3', 'Plain-language country brief written by AI from the figures', 'Why (country brief)'],
]

function ApiStatus() {
  const [health, setHealth] = useState({ status: apiEnabled ? 'checking' : 'off' })
  useEffect(() => {
    if (!apiEnabled) return
    const ctrl = new AbortController()
    fetchHealth(ctrl.signal).then((h) => setHealth({ status: h.ok ? 'up' : 'down', ...h }))
    return () => ctrl.abort()
  }, [])
  const label = { off: 'Not connected', checking: 'Checking…', up: 'Online', down: 'Unreachable' }[health.status]
  const chip = health.status === 'up' ? 'yes' : health.status === 'checking' ? 'assume' : 'no'
  return (
    <section className="card" aria-labelledby="api-title" style={{ padding: '22px 0 8px' }}>
      <div className="card-head" style={{ padding: '0 22px 14px', alignItems: 'center' }}>
        <div className="stack" style={{ gap: 4 }}>
          <h2 id="api-title" className="h2">Edu-pulse API</h2>
          <p className="sub">{apiEnabled ? <>Connected to <code>{API_BASE}</code>{health.ms != null ? ` · responded in ${health.ms} ms` : ''}</> : 'No backend configured, so the app uses its bundled copy of the backend data. Set VITE_API_URL to connect.'}</p>
        </div>
        <span className={chip} role="status">{label}</span>
      </div>
      <div className="table-wrap">
        <table className="data" style={{ minWidth: 640 }}>
          <thead><tr><th scope="col">Endpoint</th><th scope="col">What it returns</th><th scope="col">Used on</th></tr></thead>
          <tbody>{ENDPOINTS.map(([e, what, where]) => <tr key={e}><td><code>{e}</code></td><td>{what}</td><td>{where}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
  )
}
