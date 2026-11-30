import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { BUNDLED, COUNTRIES, COVERAGE, DATA, MIN_THEMES, MIN_YEAR, rankCountries, DEFAULT_WEIGHTS } from '../lib/data'
import { API_BASE, BRIEF_PATH, DATA_PATH } from '../lib/api'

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

const listStyle = { margin: '6px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }

export default function DataPage() {
  const ranked = rankCountries(DEFAULT_WEIGHTS)
  const unranked = COUNTRIES.filter((c) => !ranked.some((r) => r.iso3 === c.iso3))
  const unrankedSA = unranked.filter((c) => c.region === 'South Asia')
  const tracked = COVERAGE.total

  return (
    <>
      <section className="intro">
        <span className="eyebrow">Data and limits</span>
        <h1 className="title">What we use, how we score it, and what it can't tell you</h1>
        <p className="lead">Edu-Pulse uses only the four country-level datasets from the Education track. It tracks <strong>{tracked} countries</strong> and ranks the <strong>{ranked.length}</strong> with {MIN_THEMES} or more themes of recent data. Every number shows its year.</p>
      </section>

      <section className="callout coral" aria-labelledby="lim-title">
        <h2 id="lim-title">What it can't tell you</h2>
        <ul className="limits-list" style={listStyle}>
          <li><strong>Country level only.</strong> There's no school or student data, so it can't say which school needs help or which student will drop out.</li>
          <li><strong>{MIN_YEAR} cutoff.</strong> Values older than {MIN_YEAR} are left out. Enrolment years still run from {MIN_YEAR} to 2019, so countries aren't all compared on the same year.</li>
          <li><strong>Gaps in retention coverage.</strong> Retention needs primary and secondary enrolment, which only {COVERAGE.enrolment} of {tracked} countries have from {MIN_YEAR} or later.</li>
          <li><strong>{tracked} tracked, {ranked.length} ranked.</strong> The other {unranked.length} have fewer than {MIN_THEMES} themes with recent data, so they're shown but not ranked. That includes {unrankedSA.length} of 8 South Asian countries ({unrankedSA.map((c) => c.name).join(', ')}).</li>
          <li><strong>Counts, not rates.</strong> Out-of-school figures are numbers of children, so large countries look worse than they are. They're shown for scale and aren't part of the index.</li>
          {DATA.flags.map((f) => <li key={f.iso3}>{f.note}</li>)}
        </ul>
      </section>

      <section className="card" aria-labelledby="src-title" style={{ padding: '22px 0 8px' }}>
        <div style={{ padding: '0 22px 14px' }}><h2 id="src-title" className="h2">Sources</h2><p className="sub">{DATA.source}{DATA.generatedAt ? `. Built ${DATA.generatedAt}` : ''}. Coverage is out of the {tracked} tracked countries.</p></div>
        <div className="table-wrap">
          <table className="data pin-first" style={{ minWidth: 820 }}>
            <thead><tr><th scope="col">Dataset</th><th scope="col">What it measures</th><th scope="col">Years used</th><th scope="col" className="num">Countries (of {tracked})</th><th scope="col">Used for</th></tr></thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.file}><td><code>{s.file}</code></td><td>{s.what}</td><td>{s.years}</td><td className="num"><span className="cov"><span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${(s.n / tracked) * 100}%` }} /></span><strong>{s.n}</strong></span></td><td>{s.use}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="row">
        <section className="card pad half stack" aria-labelledby="m-title" style={{ gap: 14 }}>
          <h2 id="m-title" className="h2">How the Priority Index works</h2>
          <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, lineHeight: 1.55, color: 'var(--body)' }}>
            <li><strong>Four themes, each scaled from 0 to 100</strong> across all {tracked} tracked Sub-Saharan African and South Asian countries. 100 is the greatest need.</li>
            <li><strong>Access:</strong> share with no formal education. <strong>Retention:</strong> primary minus secondary net enrolment. <strong>Learning:</strong> learning-adjusted years, reversed. <strong>Gender:</strong> how far girls trail boys in secondary enrolment.</li>
            <li><strong>The index</strong> is the weighted average of the themes a country has data for. Weights start equal, and planners can change them on the Where screen.</li>
            <li><strong>Ranking needs {MIN_THEMES} or more themes.</strong> {tracked} countries are tracked and {ranked.length} are ranked.</li>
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

      <section className="card pad stack" aria-labelledby="sdg-title" style={{ gap: 12 }}>
        <div className="card-head" style={{ alignItems: 'center' }}>
          <h2 id="sdg-title" className="h2">How SDG 12 enters</h2>
          <span className="assume">Rule-based · not a model or forecast</span>
        </div>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--body)' }}>The Priority Index is pure SDG 4: it measures need. SDG 12, responsible consumption, enters at the action step, through a fixed rule of thumb rather than anything learned from the data.</p>
        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, lineHeight: 1.55, color: 'var(--body)' }}>
          <li><strong>Dropout wastes resources already spent.</strong> Schooling paid for doesn't become completed schooling when children leave before secondary, so part of every budget goes to retention support in the transition grades.</li>
          <li><strong>Reusable beats single-use.</strong> The rest buys materials that last several school years. Learner-years covered = sets × lifespan. Saving = learner-years × single-use cost − sets × cost per set.</li>
          <li><strong>Need decides where.</strong> The budget is shared across the top countries in proportion to their index, and each country brief suggests actions from its two largest needs using a fixed theme-to-action list.</li>
        </ol>
        <p className="sub" style={{ margin: 0 }}>Unit costs are placeholders until sourced figures are added. Try the numbers on <Link to="/plan">What to do</Link>.</p>
      </section>

      <DevDetails />
    </>
  )
}

const ENDPOINTS = [
  [`GET ${DATA_PATH}`, 'All {n} tracked countries (ranked and unranked) with theme scores, values, years and out-of-school trends, built by data_prep/build_index.py', 'Every screen'],
  [`GET ${BRIEF_PATH}?iso3=XXX`, 'Plain-language country brief written by Claude from the figures (serverless function)', 'Why (country brief)'],
]

function DevDetails() {
  const live = DATA !== BUNDLED
  return (
    <details className="card dev-details">
      <summary>
        <span className="stack" style={{ gap: 4 }}>
          <span id="api-title" className="h2">For developers</span>
          <span className="sub">Where the data comes from and the endpoints the app calls.</span>
        </span>
        <span className={live ? 'yes' : 'assume'}>{live ? 'Live file' : 'Bundled copy'}</span>
        <ChevronDown size={18} aria-hidden="true" className="dev-chev" />
      </summary>
      <p className="sub" style={{ padding: '0 22px 14px', margin: 0 }}>{live ? <>Data loaded from <code>{API_BASE}{DATA_PATH}</code>.</> : <>Couldn’t load <code>{DATA_PATH}</code>, so the app is using its bundled copy of the same file.</>} If the brief function is unavailable, the Why screen drafts the brief from the same figures.</p>
      <div className="table-wrap">
        <table className="data" style={{ minWidth: 640 }}>
          <thead><tr><th scope="col">Endpoint</th><th scope="col">What it returns</th><th scope="col">Used on</th></tr></thead>
          <tbody>{ENDPOINTS.map(([e, what, where]) => <tr key={e}><td><code>{e}</code></td><td>{what.replace('{n}', COVERAGE.total)}</td><td>{where}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
  )
}
