import { Link } from 'react-router-dom'
import { BarChart3, ExternalLink } from 'lucide-react'

// Only Power BI "Publish to web" links are embedded.
function reportUrl() {
  const raw = import.meta.env.VITE_POWERBI_URL?.trim()
  if (!raw) return null
  try {
    const u = new URL(raw)
    return u.protocol === 'https:' && (u.hostname === 'powerbi.com' || u.hostname.endsWith('.powerbi.com')) ? u.toString() : null
  } catch { return null }
}

const FIXES = [
  'Cards add up all 50 years (about 1.22bn). Default to the latest year instead.',
  'Add a country table and link the 4 tables, which have no relationships today.',
  'Use the 3 tables no visual uses yet: access, gender and learning.',
  'Remove the duplicate Total Female card. Rename the “Sum of Year” axis.',
  'Fix the page name typo and the inverted Year slicer.',
  'Point Power Query at the Drive CSVs. The M code is ready in 10alysis/powerbi.',
]
const PAGES = ['Executive overview and map', 'Access vs learning', 'Retention and out-of-school', 'Gender parity', 'Country profile (drill-through)', 'What-if weights and method']

export default function ReportPage() {
  const url = reportUrl()
  return (
    <>
      <section className="intro-row">
        <div className="intro" style={{ maxWidth: 800 }}>
          <span className="eyebrow">Full report · Power BI</span>
          <h1 className="title">The evidence behind every ranking</h1>
          <p className="lead">The analyst's report works from the same four datasets as Edu-pulse. Use it to explore trends, compare regions and check any number.</p>
        </div>
        {url && <a className="btn" href={url} target="_blank" rel="noreferrer">Open in Power BI<ExternalLink size={15} aria-hidden="true" /></a>}
      </section>

      <div className="row">
        <section className="grow stack" aria-label="Embedded report" style={{ gap: 12 }}>
          {url ? (
            <div style={{ aspectRatio: '16 / 9', borderRadius: 14, overflow: 'hidden', border: '1px solid var(--line)' }}>
              <iframe title="Edu-pulse education report (Power BI)" src={url} style={{ width: '100%', height: '100%', border: 0 }} allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
            </div>
          ) : (
            <div style={{ minHeight: 420, borderRadius: 18, border: '1px solid var(--line)', background: 'repeating-linear-gradient(135deg,#f6e3d3 0 6px,#fff8f0 6px 12px)', display: 'grid', placeItems: 'center', padding: 24 }}>
              <div className="embed-fallback">
                <span aria-hidden="true" style={{ width: 56, height: 56, borderRadius: 16, display: 'grid', placeItems: 'center', background: 'var(--tint)', color: 'var(--accent)' }}><BarChart3 size={26} /></span>
                <h2>The report isn’t published yet</h2>
                <p style={{ margin: 0, color: 'var(--body)' }}>The Power BI link hasn’t been set for this deployment, so the report can’t load here. Everything in Edu-pulse still works from the same data.</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 4 }}>
                  <Link to="/where" className="btn primary">Go to the ranking</Link>
                  <Link to="/data" className="btn">Read the data and limits</Link>
                </div>
                <span className="sub">For admins: set <code>VITE_POWERBI_URL</code> to a “Publish to web” link from powerbi.com, after checking the report is safe to make public.</span>
              </div>
            </div>
          )}
          <p className="sub">Country-level figures only. The report doesn't identify schools or students.</p>
        </section>

        <div className="side stack" style={{ maxWidth: 420, gap: 20 }}>
          <section className="card pad" aria-labelledby="fx-title" style={{ paddingTop: 20, paddingBottom: 12 }}>
            <div className="card-head" style={{ alignItems: 'center', paddingBottom: 4 }}><h2 id="fx-title" className="h2">Report fixes before the demo</h2><span className="sub" style={{ fontWeight: 700 }}>Owner: data and Power BI</span></div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {FIXES.map((f) => <li key={f} className="check-row"><span aria-hidden="true" style={{ flex: 'none', width: 20, height: 20, borderRadius: 6, border: '2px solid var(--wheat-deep)', marginTop: 1 }} /><span style={{ flex: 1 }}>{f}</span><span className="assume">To do</span></li>)}
            </ul>
          </section>
          <section className="card pad" aria-labelledby="pg-title" style={{ paddingTop: 20, paddingBottom: 12 }}>
            <h2 id="pg-title" className="h2" style={{ paddingBottom: 4 }}>Planned report pages</h2>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {PAGES.map((p, i) => <li key={p} className="check-row" style={{ alignItems: 'center' }}><span aria-hidden="true" style={{ flex: 'none', width: 28, height: 28, borderRadius: 8, display: 'grid', placeItems: 'center', background: 'var(--tint-3)', color: 'var(--accent)', fontWeight: 800, fontSize: 13 }}>{i + 1}</span>{p}</li>)}
            </ol>
          </section>
        </div>
      </div>
    </>
  )
}
