import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Printer } from 'lucide-react'
import { DATA, MIN_YEAR, THEME, THEMES, fmtInt, fmtMillions, rankCountries } from '../lib/data'
import { Mark } from '../components/Layout'
import { useSettings } from '../lib/settings'

const DEFAULTS = { budget: 1000000, split: 50, kitCost: 25, life: 3, retCost: 60, singleUse: 12, count: 8 }

export default function PlanPage() {
  const { weights, isDefault } = useSettings()
  const [v, setV] = useState(DEFAULTS)
  const set = (key) => (e) => setV((s) => ({ ...s, [key]: Math.max(0, Number(e.target.value) || 0) }))

  const top = useMemo(() => rankCountries(weights).slice(0, v.count), [weights, v.count])
  const sum = top.reduce((s, c) => s + c.score, 0)
  const pct = Math.min(100, v.split)
  const rows = top.map((c) => {
    const share = sum ? c.score / sum : 0
    const money = v.budget * share
    const kits = v.kitCost > 0 ? Math.floor((money * pct) / 100 / v.kitCost) : 0
    const years = kits * Math.max(1, v.life)
    const kept = v.retCost > 0 ? Math.floor((money * (100 - pct)) / 100 / v.retCost) : 0
    return { ...c, share, money, kits, years, kept }
  })
  const tot = rows.reduce((s, r) => ({ kits: s.kits + r.kits, years: s.years + r.years, kept: s.kept + r.kept }), { kits: 0, years: 0, kept: 0 })
  // Money view: what the same learner-years would cost with single-use materials,
  // minus what the reusable sets cost. Both unit costs are labelled assumptions.
  const singleUseCost = tot.years * v.singleUse
  const reusableCost = tot.kits * v.kitCost
  const saved = singleUseCost - reusableCost
  const reached = tot.kits + tot.kept
  const perLearner = reached ? v.budget / reached : 0

  const exportCsv = () => {
    const head = ['Rank', 'Country', 'Region', 'Priority Index', 'Largest need', 'Out of school (latest)', 'Out-of-school year', 'Share %', 'Budget USD', 'Kits', 'Learner-years', 'Kept in school']
    const lines = rows.map((r) => [r.rank, r.name, r.region, r.score, THEME[r.need].need, r.raw.oos ?? '', r.raw.oosYear ?? '', Math.round(r.share * 100), Math.round(r.money), r.kits, r.years, r.kept])
    const assumptions = [[], ['Assumptions'], ['Budget USD', v.budget], ['Share on kits %', pct], ['Cost per kit USD', v.kitCost], ['Kit lifespan years', v.life], ['Retention support per learner per year USD', v.retCost], ['Single-use set per learner per year USD', v.singleUse], [], ['Saved vs single-use materials USD', Math.round(saved)], ['Cost per learner reached USD', Math.round(perLearner)]]
    const csv = [head, ...lines, ...assumptions].map((l) => l.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'edu-pulse-budget-plan.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PlanReport v={v} pct={pct} rows={rows} tot={tot} saved={saved} perLearner={perLearner} reached={reached} weights={weights} isDefault={isDefault} />
      <div className="screen-only page-flow">
      <section className="intro-row">
        <div className="intro" style={{ maxWidth: 800 }}>
          <span className="eyebrow">What to do · SDG 12 budget scenario</span>
          <h1 className="title">Turn a budget into reusable learning materials and learners kept in school</h1>
          <p className="lead">The budget is shared across the top {v.count} priority countries in proportion to their index{isDefault ? '' : ', using your custom weights'}. Every cost below is an assumption you can change.</p>
        </div>
        <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="btn" onClick={exportCsv}><Download size={16} aria-hidden="true" />Export CSV</button>
          <button type="button" className="btn primary" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Print plan</button>
        </div>
      </section>

      <section className="money" aria-label="Money impact" aria-live="polite">
        <div className="money-main">
          <span className="money-label">{saved >= 0 ? 'Saved vs buying single-use materials' : 'Extra cost vs single-use materials'}</span>
          <span className="money-value">{saved < 0 ? '−' : ''}${fmtInt(Math.abs(saved))}</span>
          <span className="money-note">{fmtInt(tot.years)} learner-years × ${v.singleUse} single-use, minus {fmtInt(tot.kits)} reusable sets × ${v.kitCost}. Both costs are placeholders until sourced.</span>
        </div>
        <div className="money-side">
          <div><span className="money-small">${fmtInt(perLearner)}</span><span>budget per learner reached ({fmtInt(reached)} learners)</span></div>
          <div><span className="money-small">{Math.round((pct))}% · {100 - pct}%</span><span>materials · retention support</span></div>
        </div>
      </section>

      <section className="kpis" aria-label="Scenario results" aria-live="polite">
        <div className="kpi"><span className="kv">${fmtInt(v.budget)}</span><span className="kl">total budget across {rows.length} countries</span></div>
        <div className="kpi"><span className="kv">{fmtInt(tot.kits)}</span><span className="kl">sets of reusable learning materials</span></div>
        <div className="kpi hl"><span className="kv">{fmtInt(tot.years)}</span><span className="kl"><strong>learner-years of materials</strong>: single-use sets not bought over the materials' lifespan</span></div>
        <div className="kpi"><span className="kv">{fmtInt(tot.kept)}</span><span className="kl">learners given a year of retention support in the transition grades</span></div>
      </section>

      <div className="row">
        <section className="card pad side stack" aria-labelledby="in-title" style={{ gap: 18 }}>
          <div className="stack" style={{ gap: 4 }}><h2 id="in-title" className="h2">Scenario inputs</h2><p className="sub">Results update as you type.</p></div>
          <div className="field"><label htmlFor="b">Total budget (USD)</label><input id="b" type="number" min="0" step="10000" value={v.budget} onChange={set('budget')} /></div>
          <div className="field"><label htmlFor="n">Countries to fund</label><input id="n" type="number" min="1" max="15" value={v.count} onChange={(e) => setV((s) => ({ ...s, count: Math.min(15, Math.max(1, Number(e.target.value) || 1)) }))} /></div>
          <div className="field"><label htmlFor="s">Share spent on learning materials (%)</label><input id="s" type="number" min="0" max="100" value={v.split} onChange={set('split')} /><span className="sub">The rest goes to retention support.</span></div>
          <div className="field"><label htmlFor="k">Cost per set of reusable materials (USD)</label><input id="k" type="number" min="1" value={v.kitCost} onChange={set('kitCost')} /><span className="assume">Placeholder · add a sourced figure</span></div>
          <div className="field"><label htmlFor="l">Lifespan of the materials (school years)</label><input id="l" type="number" min="1" max="10" value={v.life} onChange={set('life')} /><span className="assume">Placeholder · add a sourced figure</span></div>
          <div className="field"><label htmlFor="su">Single-use materials per learner per year (USD)</label><input id="su" type="number" min="0" value={v.singleUse} onChange={set('singleUse')} /><span className="assume">Placeholder · add a sourced figure</span></div>
          <div className="field"><label htmlFor="r">Retention support per learner per year (USD)</label><input id="r" type="number" min="1" value={v.retCost} onChange={set('retCost')} /><span className="assume">Placeholder · add a sourced figure</span></div>
          <button type="button" className="btn ghost no-print" onClick={() => setV(DEFAULTS)}>Reset inputs</button>
        </section>

        <div className="grow stack" style={{ gap: 24 }}>
          <section className="card pad stack" aria-labelledby="split-title" style={{ gap: 12 }}>
            <h2 id="split-title" className="h2">Budget split</h2>
            <div className="split" role="img" aria-label={`${pct}% reusable learning materials, ${100 - pct}% retention support`}>
              {pct > 0 && <span style={{ background: 'var(--brand)', flex: `${pct} 1 0` }} />}
              {pct < 100 && <span style={{ background: 'var(--ink)', flex: `${100 - pct} 1 0` }} />}
            </div>
            <div className="legend">
              <span><span className="dot" style={{ borderRadius: 3, background: 'var(--brand)' }} />Reusable learning materials {pct}%</span>
              <span><span className="dot" style={{ borderRadius: 3, background: 'var(--ink)' }} />Retention support {100 - pct}%</span>
            </div>
          </section>

          <section className="card" aria-labelledby="a-title" style={{ padding: '22px 0 8px' }}>
            <div className="stack" style={{ padding: '0 22px 14px', gap: 4 }}>
              <h2 id="a-title" className="h2">Allocation by country</h2>
              <p className="sub">Top {rows.length} by Priority Index. <Link to="/where">Change the weights</Link> to change who's funded.</p>
            </div>
            <div className="table-wrap">
              <table className="data pin-first" style={{ minWidth: 860 }}>
                <thead>
                  <tr>
                    <th scope="col">Country</th>
                    <th scope="col" className="num">Index</th>
                    <th scope="col" className="num">Out of school (latest)</th>
                    <th scope="col" className="num">Share</th>
                    <th scope="col" className="num">Budget (USD)</th>
                    <th scope="col" className="num">Material sets</th>
                    <th scope="col" className="num">Learner-years</th>
                    <th scope="col" className="num">Kept in school</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.iso3}>
                      <td><Link to={`/country/${r.iso3}`} style={{ color: 'var(--ink)', textDecoration: 'none' }}><strong style={{ fontWeight: 600 }}>{r.name}</strong></Link><div style={{ fontSize: 12, color: 'var(--muted)' }}>{THEME[r.need].need}</div></td>
                      <td className="num" style={{ fontWeight: 700 }}>{r.score}</td>
                      <td className="num" style={{ color: 'var(--text-2)' }}>{r.raw.oos != null ? `${fmtMillions(r.raw.oos)} (${r.raw.oosYear})` : '—'}</td>
                      <td className="num">{Math.round(r.share * 100)}%</td>
                      <td className="num">{fmtInt(r.money)}</td>
                      <td className="num">{fmtInt(r.kits)}</td>
                      <td className="num" style={{ color: 'var(--accent)', fontWeight: 700 }}>{fmtInt(r.years)}</td>
                      <td className="num">{fmtInt(r.kept)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="callout sage">
            <h2>What counts as reusable learning materials?</h2>
            <p>Materials used by many learners or over several school years instead of being bought again each term: loaned textbooks, slates and write-and-wipe workbooks, shared counting and letter sets, and durable devices with offline content.</p>
            <p>When learners drop out, the years already spent on them don't become completed schooling. Reusable materials cut repeat purchases, and retention support protects spending already made. That's the SDG 12 link.</p>
          </section>
        </div>
      </div>
      </div>
    </>
  )
}

// Print-only report: a clean A4 plan paper, without inputs or controls.
function PlanReport({ v, pct, rows, tot, saved, perLearner, reached, weights, isDefault }) {
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const totalW = THEMES.reduce((a, t) => a + weights[t.key], 0) || 1
  const totalMoney = rows.reduce((a, r) => a + r.money, 0)
  const names = rows.map((r) => r.name)
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] || ''
  return (
    <article className="print-report" aria-hidden="true">
      <header className="pr-head">
        <div className="pr-brand"><Mark size={30} /><span className="wordmark" style={{ fontSize: 20 }}>Edu-<b>Pulse</b></span></div>
        <div className="pr-meta"><strong>Budget plan</strong><span>{date}</span></div>
      </header>

      <h1 className="pr-title">Reusable learning materials and retention support: a funding plan for {rows.length} priority {rows.length === 1 ? 'country' : 'countries'}</h1>
      <p className="pr-lead">This plan shares a budget of <strong>${fmtInt(v.budget)}</strong> across {list}, in proportion to each country’s Priority Index{isDefault ? '' : ' (custom weights)'}. {pct}% goes to reusable learning materials and {100 - pct}% to retention support in the transition grades.</p>

      <section className="pr-figs">
        <div><span>{fmtInt(tot.kits)}</span>sets of reusable learning materials</div>
        <div><span>{fmtInt(tot.years)}</span>learner-years of materials over {v.life} years</div>
        <div><span>{fmtInt(tot.kept)}</span>learners given a year of retention support</div>
        <div><span>{saved < 0 ? '−' : ''}${fmtInt(Math.abs(saved))}</span>{saved >= 0 ? 'saved' : 'extra'} vs single-use materials*</div>
      </section>

      <h2 className="pr-h2">1. Allocation by country</h2>
      <table className="pr-table">
        <thead><tr><th>Rank</th><th>Country</th><th>Largest need</th><th className="n">Index</th><th className="n">Share</th><th className="n">Budget (USD)</th><th className="n">Material sets</th><th className="n">Learner-years</th><th className="n">Kept in school</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.iso3}><td>{r.rank}</td><td><strong>{r.name}</strong></td><td>{THEME[r.need].need}</td><td className="n">{r.score}</td><td className="n">{Math.round(r.share * 100)}%</td><td className="n">{fmtInt(r.money)}</td><td className="n">{fmtInt(r.kits)}</td><td className="n">{fmtInt(r.years)}</td><td className="n">{fmtInt(r.kept)}</td></tr>
          ))}
          <tr className="pr-total"><td></td><td>Total</td><td></td><td className="n"></td><td className="n">100%</td><td className="n">{fmtInt(totalMoney)}</td><td className="n">{fmtInt(tot.kits)}</td><td className="n">{fmtInt(tot.years)}</td><td className="n">{fmtInt(tot.kept)}</td></tr>
        </tbody>
      </table>

      <h2 className="pr-h2">2. Why these countries</h2>
      <table className="pr-table">
        <thead><tr><th>Country</th><th>Region</th><th>What the data shows</th><th className="n">Out of school</th></tr></thead>
        <tbody>
          {rows.map((r) => {
            const x = r.raw
            const facts = [
              x.noEdu != null && `${Math.round(x.noEdu)}% no formal education (${x.noEduYear})`,
              x.retGap != null && `secondary enrolment ${Math.round(x.retGap)} pts below primary (${x.nerYear})`,
              x.lays != null && `${x.lays.toFixed(1)} learning-adjusted years (${x.laysYear})`,
              x.genderGap > 0 && `girls ${Math.round(x.genderGap)} pts behind in secondary (${x.genderYear ?? x.nerYear})`,
            ].filter(Boolean).join('; ')
            return <tr key={r.iso3}><td><strong>{r.name}</strong></td><td>{r.region}</td><td>{facts}</td><td className="n">{x.oos != null ? `${fmtMillions(x.oos)} (${x.oosYear})` : '—'}</td></tr>
          })}
        </tbody>
      </table>

      <div className="pr-cols">
        <section>
          <h2 className="pr-h2">3. Assumptions</h2>
          <table className="pr-table pr-kv">
            <tbody>
              <tr><td>Total budget</td><td className="n">${fmtInt(v.budget)}</td></tr>
              <tr><td>Share on learning materials</td><td className="n">{pct}%</td></tr>
              <tr><td>Cost per reusable set*</td><td className="n">${v.kitCost}</td></tr>
              <tr><td>Lifespan of materials*</td><td className="n">{v.life} school years</td></tr>
              <tr><td>Single-use materials per learner per year*</td><td className="n">${v.singleUse}</td></tr>
              <tr><td>Retention support per learner per year*</td><td className="n">${v.retCost}</td></tr>
              <tr><td>Budget per learner reached</td><td className="n">${fmtInt(perLearner)} ({fmtInt(reached)} learners)</td></tr>
              <tr><td>Index weights</td><td className="n">{THEMES.map((t) => `${t.label} ${Math.round((weights[t.key] / totalW) * 100)}%`).join(' · ')}</td></tr>
            </tbody>
          </table>
          <p className="pr-small">* Placeholder unit costs. Replace with sourced figures before using this plan for decisions.</p>
        </section>
        <section>
          <h2 className="pr-h2">4. Method</h2>
          <p className="pr-text">Each country is scored 0–100 on four themes (access, retention, learning and gender parity) across 56 Sub-Saharan African and South Asian countries. The Priority Index is the weighted average of the themes a country has data for; countries need at least 3 themes from {MIN_YEAR} or later to be ranked.</p>
          <p className="pr-text">Budget per country = total × its share of the summed index. Material sets = materials budget ÷ cost per set. Learner-years = sets × lifespan. Learners kept in school = retention budget ÷ cost per learner. Saved = learner-years × single-use cost − sets × cost per set.</p>
        </section>
      </div>

      <h2 className="pr-h2">5. Limits</h2>
      <p className="pr-text">The data is country-level, so it can guide where to fund, not which schools or students to support. Out-of-school figures are counts, not rates, and years differ between countries. Source: {DATA.source}.</p>

      <footer className="pr-foot">Prepared with Edu-Pulse by Team Byteforce · 10Alytics Global Hackathon 2026 · edu-pulse-weld.vercel.app</footer>
    </article>
  )
}
