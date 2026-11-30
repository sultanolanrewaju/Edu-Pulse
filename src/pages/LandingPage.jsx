import { HoverGroup, Magnetic, Reveal, WordReveal } from '../components/Amicro'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Building2, HandCoins, LineChart, PlayCircle } from 'lucide-react'
import { COUNTRIES, COVERAGE, DEFAULT_WEIGHTS, MEDIANS, MIN_YEAR, THEMES, THEME, fmtMillions, rankCountries } from '../lib/data'
import { useTour } from '../components/Tour'

// Respect the user's motion preference everywhere on this page.
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Adds .is-in to elements with [data-reveal] when they scroll into view.
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const items = root.querySelectorAll('[data-reveal]')
    if (reducedMotion() || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-in')); return }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } })
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 })
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return ref
}

// Counts up to a number once it is visible.
function CountUp({ value, format = (v) => Math.round(v).toLocaleString('en-US'), duration = 1100 }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(reducedMotion() ? value : 0)
  useEffect(() => {
    if (reducedMotion()) { setShown(value); return }
    const el = ref.current
    let raf
    const run = () => {
      const start = performance.now()
      const tick = (t) => {
        const p = Math.min(1, (t - start) / duration)
        setShown(value * (1 - (1 - p) ** 3))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect() } }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [value, duration])
  return <span ref={ref} aria-label={format(value)}><span aria-hidden="true">{format(shown)}</span></span>
}

function heat(v) {
  if (v === null) return { background: 'var(--hatch)', color: 'var(--muted)' }
  if (v >= 85) return { background: '#ff6115', color: '#1d1712' }
  if (v >= 65) return { background: '#ff9a5c', color: '#1d1712' }
  if (v >= 40) return { background: '#ffc7a3', color: '#1d1712' }
  return { background: '#ffebdd', color: '#4f4339' }
}

export default function LandingPage() {
  const ref = useReveal()
  const tour = useTour()
  const ranked = useMemo(() => rankCountries(DEFAULT_WEIGHTS), [])
  const top = ranked[0]
  const top5 = ranked.slice(0, 5)
  const unranked = COUNTRIES.length - ranked.length
  const series = (top?.oosSeries || []).slice(-6)
  const maxOos = Math.max(1, ...series.map(([, v]) => v))
  const r = top?.raw || {}

  return (
    <div ref={ref} className="landing">
      {/* Hero */}
      <section className="lp-hero">
        <div className="lp-hero-copy">
          <span className="lp-pill"><span className="pulse-dot" aria-hidden="true" />Live Education track data · SDG 4 and SDG 12</span>
          <WordReveal className="lp-title" parts={[{ text: 'Know where education support will do the ' }, { text: 'most good', em: true }, { text: '.' }]} />
          <p className="lp-lead">Edu-pulse ranks {COVERAGE.total} countries in Sub-Saharan Africa and South Asia by need, explains what drives each score, and shows what a budget for reusable learning materials and retention support can achieve.</p>
          <div className="lp-actions">
            <Magnetic><Link to="/where" className="btn primary lp-btn">Explore the priorities <ArrowRight size={17} aria-hidden="true" /></Link></Magnetic>
            <button type="button" className="btn lp-btn tour-launch" onClick={tour.start}><PlayCircle size={18} aria-hidden="true" />Take the 1-minute tour</button>
          </div>
        </div>

        <div className="lp-preview card" aria-label="Preview: top five countries by Priority Index">
          <div className="lp-preview-head">
            <strong>Priority ranking</strong>
            <span className="sub">Equal weights</span>
          </div>
          <div className="lp-preview-cols" aria-hidden="true">
            <span>Country</span><span>Index</span>{THEMES.map((t) => <span key={t.key} className="lp-c">{t.label.slice(0, 3)}</span>)}
          </div>
          <ol className="lp-rows">
            {top5.map((c, i) => (
              <li key={c.iso3} style={{ '--i': i }}>
                <Link to={`/country/${c.iso3}`} className="lp-row">
                  <span className="lp-name"><b>{c.rank}</b>{c.name}</span>
                  <span className="lp-index"><strong>{c.score}</strong><span className="lp-bar"><span style={{ '--w': `${c.score}%` }} /></span></span>
                  {THEMES.map((t) => <span key={t.key} className="lp-heat" style={heat(c.themes[t.key])}>{c.themes[t.key] === null ? '—' : Math.round(c.themes[t.key])}</span>)}
                </Link>
              </li>
            ))}
          </ol>
          <span className="sub">Need from 0 to 100 per theme · brighter means greater need</span>
        </div>
      </section>

      {/* Numbers */}
      <Reveal as="section" className="lp-stats band white flush" aria-label="Key figures">
        <div><span className="lp-num"><CountUp value={COVERAGE.total} /></span><span>countries in Sub-Saharan Africa and South Asia</span></div>
        <div><span className="lp-num"><CountUp value={ranked.length} /></span><span>ranked on data from {MIN_YEAR} or later · {unranked} need better data</span></div>
        <div><span className="lp-num">{r.oos != null ? <CountUp value={r.oos} format={(v) => fmtMillions(v)} /> : '—'}</span><span>children out of school in {top?.name} ({r.oosYear}), the top priority</span></div>
        <div><span className="lp-num"><CountUp value={THEMES.length} /></span><span>themes: {THEMES.map((t) => t.label.toLowerCase()).join(', ')}</span></div>
      </Reveal>

      {/* Action loop */}
      <Reveal as="section" className="lp-loop" aria-label="How Edu-pulse turns data into a decision">
        <div className="lp-loop-step"><small>01 · WHERE</small><span className="lp-loop-word">Find<span>.</span></span><p>Rank {ranked.length} countries by need and set the weights that match your priorities.</p></div>
        <div className="lp-loop-step"><small>02 · WHY</small><span className="lp-loop-word">Understand<span>.</span></span><p>See what drives each score against the regional median, with the year behind every number.</p></div>
        <div className="lp-loop-step"><small>03 · WHAT TO DO</small><span className="lp-loop-word">Fund<span>.</span></span><p>Turn a budget into reusable learning materials and retention support, and see what it saves.</p></div>
      </Reveal>

      {/* Problem */}
      <section className="lp-split band white">
        <Reveal className="lp-sec-head">
          <span className="eyebrow">The problem</span>
          <h2 className="lp-h2">Access isn’t enough when learning and completion fall short.</h2>
          <p className="lp-text">Money spent on books, classrooms and devices is wasted when children drop out before secondary school or attend without learning. That’s both an SDG 4 and an SDG 12 problem: education resources used where they can’t turn into learning.</p>
        </Reveal>
        <div className="lp-facts">
          {top && r.lays != null && (
            <Reveal className="lp-fact card" delay={0}>
              <span className="lp-fact-num">{r.lays.toFixed(1)} <small>years</small></span>
              <p>Learning-adjusted schooling in {top.name} ({r.laysYear}), against a regional median of {MEDIANS.lays?.toFixed(1)}.</p>
            </Reveal>
          )}
          {top && r.retGap != null && (
            <Reveal className="lp-fact card" delay={0.1}>
              <span className="lp-fact-num">{Math.round(r.retGap)} <small>points</small></span>
              <p>How far secondary enrolment trails primary in {top.name} ({r.nerYear}). The regional median gap is {Math.round(MEDIANS.retGap)}.</p>
            </Reveal>
          )}
          {series.length > 1 && (
            <Reveal className="lp-fact card" delay={0.2}>
              <span className="lp-fact-num">{fmtMillions(series[series.length - 1][1])}</span>
              <p>Children out of school in {top.name} in {series[series.length - 1][0]}, up from {fmtMillions(series[0][1])} in {series[0][0]}.</p>
              <div className="lp-spark" data-reveal aria-hidden="true">
                {series.map(([y, v], i) => <span key={y} style={{ '--h': `${(v / maxOos) * 100}%`, '--i': i }} className={i === series.length - 1 ? 'on' : ''} />)}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="lp-how">
        <Reveal className="lp-sec-head">
          <span className="eyebrow">How it works</span>
          <h2 className="lp-h2">From data to a funding decision in three steps.</h2>
        </Reveal>
        <HoverGroup className="lp-steps" id="steps-bg" items={[
            <Link to="/where" className="lp-step card">
              <span className="lp-step-n">01</span>
              <strong>Where</strong>
              <p>Rank countries on four themes. Set the weights to match your priorities and filter by region or largest need.</p>
              <div className="lp-mini-heat" aria-hidden="true">{top5.slice(0, 3).map((c) => <span key={c.iso3}>{THEMES.map((t) => <i key={t.key} style={heat(c.themes[t.key])} />)}</span>)}</div>
            </Link>,
            <Link to={top ? `/country/${top.iso3}` : '/where'} className="lp-step card">
              <span className="lp-step-n">02</span>
              <strong>Why</strong>
              <p>Open any country to see what drives its score, how it compares with the regional median, and how out-of-school numbers have moved.</p>
              <div className="lp-mini-spark" aria-hidden="true">{series.map(([y, v], i) => <i key={y} style={{ height: `${(v / maxOos) * 100}%` }} className={i === series.length - 1 ? 'on' : ''} />)}</div>
            </Link>,
            <Link to="/plan" className="lp-step card">
              <span className="lp-step-n">03</span>
              <strong>What to do</strong>
              <p>Split a budget between reusable learning materials and retention support across the top countries, then export the plan.</p>
              <div className="lp-mini-split" aria-hidden="true"><i style={{ flex: 50 }} /><i style={{ flex: 50 }} /></div>
            </Link>,
        ]} />
      </section>

      {/* Audience */}
      <Reveal as="section" className="lp-who band white">
        <div className="lp-sec-head">
          <span className="eyebrow">Who it’s for</span>
          <h2 className="lp-h2">Built for the people who decide where education money goes.</h2>
        </div>
        <ul className="lp-who-list">
          <li><Building2 size={20} aria-hidden="true" /><span><strong>Education planners</strong> in ministries and NGOs choosing which countries and themes to prioritise.</span></li>
          <li><HandCoins size={20} aria-hidden="true" /><span><strong>Funders and SDG programmes</strong> checking that a budget reaches the places where it protects the most learning.</span></li>
          <li><LineChart size={20} aria-hidden="true" /><span><strong>Analysts</strong> who want the method, the years behind every number and the full Power BI report.</span></li>
        </ul>
      </Reveal>

      <div className="lp-end">
      {/* Honesty */}
      <Reveal as="section" className="lp-trust">
        <BarChart3 size={22} aria-hidden="true" />
        <p><strong>Honest about the data.</strong> Edu-pulse uses four country-level datasets from the Education track. Every number shows its year, values older than {MIN_YEAR} are left out, and the data can rank countries but can’t identify schools or students. <Link to="/data">Read the data and limits</Link>.</p>
      </Reveal>

      {/* CTA */}
      <Reveal as="section" className="lp-cta">
        <div>
          <h2 className="lp-h2" style={{ margin: 0 }}>Start with the countries that need it most.</h2>
          <p className="lp-text" style={{ margin: '8px 0 0' }}>{top ? `${top.name} leads with an index of ${top.score}, driven by its ${THEME[top.need].label.toLowerCase()} gap.` : ''}</p>
        </div>
        <Magnetic><Link to="/where" className="btn primary lp-btn">Explore the priorities <ArrowRight size={17} aria-hidden="true" /></Link></Magnetic>
      </Reveal>
      </div>
    </div>
  )
}
