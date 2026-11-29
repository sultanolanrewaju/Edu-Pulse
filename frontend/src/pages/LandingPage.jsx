import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Compass, Search, Sprout } from 'lucide-react'
import { COUNTRIES, COVERAGE, DEFAULT_WEIGHTS, MIN_YEAR, THEMES, THEME, fmtMillions, rankCountries } from '../lib/data'
import { Mark } from '../components/Layout'

const STEPS = [
  { icon: Search, title: 'Where', to: '/where', text: 'Rank Sub-Saharan Africa and South Asia by need across access, retention, learning and gender parity. Set the weights to match your priorities.' },
  { icon: Compass, title: 'Why', to: null, text: 'Open any country to see what drives its score, how it compares with the regional median, and how out-of-school numbers have moved.' },
  { icon: Sprout, title: 'What to do', to: '/plan', text: 'Turn a budget into reusable learning materials and retention support for the countries that need it most, and export the plan.' },
  { icon: BarChart3, title: 'Evidence', to: '/data', text: 'Every number shows its year and source. The Data and limits page says exactly what the data can and can’t tell you.' },
]

export default function LandingPage() {
  const ranked = useMemo(() => rankCountries(DEFAULT_WEIGHTS), [])
  const top = ranked[0]
  const top5 = ranked.slice(0, 5)
  const unranked = COUNTRIES.length - ranked.length

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Edu-pulse · SDG 4 and SDG 12</span>
          <h1 className="hero-title">Find where education support will do the <span>most good</span>.</h1>
          <p className="lead">Hundreds of millions of children are out of school or not learning, and money spent where it can’t turn into learning is wasted. Edu-pulse helps education planners and funders decide where to act first, why, and what a budget can achieve.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link to="/where" className="btn primary" style={{ minHeight: 52, padding: '0 24px', fontSize: 15 }}>Explore the priorities <ArrowRight size={17} aria-hidden="true" /></Link>
            {top && <Link to={`/country/${top.iso3}`} className="btn" style={{ minHeight: 52, padding: '0 22px', fontSize: 15 }}>See why {top.name} ranks first</Link>}
          </div>
        </div>
        <div className="card hero-card" aria-label="Top five priority countries">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Mark size={32} />
            <strong style={{ fontSize: 15 }}>Top 5 by Priority Index</strong>
          </div>
          <ol className="hero-list">
            {top5.map((c) => (
              <li key={c.iso3}>
                <Link to={`/country/${c.iso3}`}>
                  <span className="hero-rank">{c.rank}</span>
                  <span style={{ flex: 1, minWidth: 0 }}><strong>{c.name}</strong><span>{THEME[c.need].need}</span></span>
                  <span className="hero-score">{c.score}</span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="sub" style={{ marginTop: 8 }}>Equal weights. Change them on the Where screen.</p>
        </div>
      </section>

      <section className="kpis" aria-label="Key figures">
        <div className="kpi"><span className="kv">{COVERAGE.total}</span><span className="kl">countries in Sub-Saharan Africa and South Asia</span></div>
        <div className="kpi"><span className="kv">{ranked.length}</span><span className="kl">ranked with recent data from {MIN_YEAR} or later; {unranked} need better data</span></div>
        <div className="kpi"><span className="kv">{top?.raw.oos != null ? fmtMillions(top.raw.oos) : '—'}</span><span className="kl">children out of school in {top?.name} ({top?.raw.oosYear}), the top priority</span></div>
        <div className="kpi"><span className="kv">4</span><span className="kl">themes: {THEMES.map((t) => t.label.toLowerCase()).join(', ')}</span></div>
      </section>

      <section className="stack" aria-labelledby="how-title" style={{ gap: 18 }}>
        <div className="intro" style={{ gap: 6 }}>
          <span className="eyebrow">How it works</span>
          <h2 id="how-title" className="h2" style={{ fontSize: 28, letterSpacing: '-0.6px' }}>From data to a decision in three steps</h2>
        </div>
        <div className="steps">
          {STEPS.map(({ icon: Icon, title, to, text }) => {
            const href = to || (top ? `/country/${top.iso3}` : '/where')
            return (
              <Link key={title} to={href} className="card pad step">
                <span className="step-icon" aria-hidden="true"><Icon size={20} /></span>
                <strong style={{ fontSize: 18 }}>{title}</strong>
                <span style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.55 }}>{text}</span>
                <span className="step-more">Open <ArrowRight size={14} aria-hidden="true" /></span>
              </Link>
            )
          })}
        </div>
      </section>

      <div className="row stretch">
        <section className="callout half" aria-labelledby="why-title" style={{ padding: '22px 26px' }}>
          <h2 id="why-title" style={{ fontSize: 20 }}>Why it matters for SDG 12</h2>
          <p>When children drop out or don’t learn, the books, classrooms and devices bought for them are under-used. Edu-pulse points reusable learning materials and retention support at the places where they protect the most learning, so less is wasted.</p>
        </section>
        <section className="callout sage half" aria-labelledby="data-title" style={{ padding: '22px 26px' }}>
          <h2 id="data-title" style={{ fontSize: 20 }}>Built on the Education track data</h2>
          <p>Four country-level datasets: basic education access, gender and enrolment, learning-adjusted years of schooling, and out-of-school children. The data can rank countries; it can’t identify schools or students, and we say so.</p>
          <p><Link to="/data">Read the data and limits →</Link></p>
        </section>
      </div>

      <section className="cta" aria-labelledby="cta-title">
        <div>
          <h2 id="cta-title" className="h2" style={{ fontSize: 24 }}>Start with the countries that need it most</h2>
          <p className="sub" style={{ fontSize: 15 }}>Edu-pulse by Team Byteforce · 10Alytics Global Hackathon 2026</p>
        </div>
        <Link to="/where" className="btn primary" style={{ minHeight: 52, padding: '0 24px', fontSize: 15 }}>Explore the priorities <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
    </>
  )
}
