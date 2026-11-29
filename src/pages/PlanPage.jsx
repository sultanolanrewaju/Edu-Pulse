import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Printer } from 'lucide-react'
import { THEME, fmtInt, fmtMillions, rankCountries } from '../lib/data'
import { useSettings } from '../lib/settings'

const DEFAULTS = { budget: 1000000, split: 50, kitCost: 25, life: 3, retCost: 60, singleUse: 12, count: 5 }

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

      <section className="kpis" aria-label="Scenario results" aria-live="polite">
        <div className="kpi"><span className="kv">${fmtInt(v.budget)}</span><span className="kl">total budget across {rows.length} countries</span></div>
        <div className="kpi"><span className="kv">{fmtInt(tot.kits)}</span><span className="kl">sets of reusable learning materials</span></div>
        <div className="kpi hl"><span className="kv">{fmtInt(tot.years)}</span><span className="kl"><strong>learner-years of materials</strong>: single-use sets not bought over the materials' lifespan</span></div>
        <div className="kpi"><span className="kv">{fmtInt(tot.kept)}</span><span className="kl">learners given a year of retention support in the transition grades</span></div>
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
              {pct < 100 && <span style={{ background: 'var(--sage)', flex: `${100 - pct} 1 0` }} />}
            </div>
            <div className="legend">
              <span><span className="dot" style={{ borderRadius: 3, background: 'var(--brand)' }} />Reusable learning materials {pct}%</span>
              <span><span className="dot" style={{ borderRadius: 3, background: 'var(--sage)' }} />Retention support {100 - pct}%</span>
            </div>
          </section>

          <section className="card" aria-labelledby="a-title" style={{ padding: '22px 0 8px' }}>
            <div className="stack" style={{ padding: '0 22px 14px', gap: 4 }}>
              <h2 id="a-title" className="h2">Allocation by country</h2>
              <p className="sub">Top {rows.length} by Priority Index. <Link to="/where">Change the weights</Link> to change who's funded.</p>
            </div>
            <div className="table-wrap">
              <table className="data" style={{ minWidth: 860 }}>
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
    </>
  )
}
