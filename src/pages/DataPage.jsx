import { COUNTRIES, COVERAGE, DATA, MIN_THEMES, MIN_YEAR, rankCountries, DEFAULT_WEIGHTS } from '../lib/data'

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

const ENDPOINTS = [
  ['GET /data/countries.json', 'All 56 countries with theme scores, values, years and out-of-school trends', 'Every screen'],
  ['GET /api/brief?iso3=XXX', 'A plain-language country brief written by AI from the figures', 'Why (country brief)'],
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
        <p className="lead">
          Edu-Pulse uses only the four country-level datasets from the Education track. Every number
          shows its year. Latest values are from {MIN_YEAR} or later, and out-of-school trend charts
          include earlier years for context. {COVERAGE.total} countries are tracked and {ranked.length} have
          enough data to be ranked.
        </p>
      </section>

      <section className="card" aria-labelledby="api-title" style={{ padding: '22px 0 8px' }}>
        <div className="card-head" style={{ padding: '0 22px 14px', alignItems: 'center' }}>
          <div className="stack" style={{ gap: 4 }}>
            <h2 id="api-title" className="h2">Data and AI brief</h2>
            <p className="sub">
              Data loads from <code>/data/countries.json</code>. If the brief function is unavailable,
              the Why screen drafts the brief from the same figures.
            </p>
          </div>
          <span className="yes" role="status">Live file</span>
        </div>
        <div className="table-wrap">
          <table className="data" style={{ minWidth: 640 }}>
            <thead>
              <tr><th scope="col">Endpoint</th><th scope="col">What it returns</th><th scope="col">Used on</th></tr>
            </thead>
            <tbody>
              {ENDPOINTS.map(([e, what, where]) => (
                <tr key={e}><td><code>{e}</code></td><td>{what}</td><td>{where}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-labelledby="src-title" style={{ padding: '22px 0 8px' }}>
        <div style={{ padding: '0 22px 14px' }}>
          <h2 id="src-title" className="h2">Sources</h2>
          <p className="sub">{DATA.source}{DATA.generatedAt ? `. Built ${DATA.generatedAt}` : ''}.</p>
        </div>
        <div className="table-wrap">
          <table className="data" style={{ minWidth: 820 }}>
            <thead>
              <tr>
                <th scope="col">Dataset</th>
                <th scope="col">What it measures</th>
                <th scope="col">Years used</th>
                <th scope="col" className="num">Countries (of {COVERAGE.total})</th>
                <th scope="col">Used for</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.file}>
                  <td><code>{s.file}</code></td>
                  <td>{s.what}</td>
                  <td>{s.years}</td>
                  <td className="num">
                    <span className="cov">
                      <span className="bar-track" aria-hidden="true">
                        <span className="bar-fill" style={{ width: `${(s.n / COVERAGE.total) * 100}%` }} />
                      </span>
                      <strong>{s.n}</strong>
                    </span>
                  </td>
                  <td>{s.use}</td>
                </tr>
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
          <div className="callout" style={{ fontSize: 14 }}>
            <strong>Largest need</strong> is the theme with the highest score for that country.
          </div>
        </section>

        <section className="card half" aria-labelledby="can-title" style={{ padding: '22px 0 8px' }}>
          <div style={{ padding: '0 22px 12px' }}><h2 id="can-title" className="h2">What this data can and can't tell you</h2></div>
          <table className="data">
            <tbody>
              {CAN.map(([q, ok]) => (
                <tr key={q}>
                  <td>{q}</td>
                  <td style={{ textAlign: 'right' }}>{ok ? <span className="yes">Yes</span> : <span className="no">No</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="row">
        <section className="card pad half stack" aria-labelledby="sdg-title" style={{ gap: 10 }}>
          <h2 id="sdg-title" className="h2">How SDG 12 enters</h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'var(--body)' }}>
            Each country's largest need maps to a suggested focus, such as reusable learning materials
            where retention is weak. This is a rule-based recommendation, not measured data on waste.
          </p>
        </section>
      </div>

      <div className="row stretch">
        <section className="callout coral grow" aria-labelledby="g-title">
          <h2 id="g-title">Known gaps</h2>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
            <li>{unranked.length} countries can't be ranked yet, including {unrankedSA.length} of 8 in South Asia ({unrankedSA.map((c) => c.name).join(', ')}).</li>
            <li>Out-of-school figures are counts, not rates, so large countries look worse than they are.</li>
            {DATA.flags.map((f) => <li key={f.iso3}>{f.note}</li>)}
            <li>Enrolment years run from {MIN_YEAR} to 2019, so countries aren't all compared on the same year.</li>
          </ul>
        </section>
      </div>
    </>
  )
}