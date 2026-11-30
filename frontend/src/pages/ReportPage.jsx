import { Link } from 'react-router-dom'
import { ExternalLink, Download } from 'lucide-react'

// Only Power BI "Publish to web" links are embedded.
function reportUrl() {
  const raw = import.meta.env.VITE_POWERBI_URL?.trim()
  if (!raw) return null
  try {
    const u = new URL(raw)
    return u.protocol === 'https:' && (u.hostname === 'powerbi.com' || u.hostname.endsWith('.powerbi.com')) ? u.toString() : null
  } catch { return null }
}

// Edit this list so it matches the pages Timi has actually built.
const PAGES = [
  'Priority ranking and regional comparison',
  'Access, retention, learning and gender themes',
  'Out-of-school trends by country',
]

export default function ReportPage() {
  const url = reportUrl()
  return (
    <>
      <section className="intro-row">
        <div className="intro" style={{ maxWidth: 800 }}>
          <span className="eyebrow">Analyst report · Power BI</span>
          <h1 className="title">The evidence behind every ranking</h1>
          <p className="lead">
            The analyst's report uses the same four datasets as Edu-Pulse. It lets an analyst
            check trends, compare regions and verify the figures behind the ranking.
          </p>
        </div>
        {url ? (
          <a className="btn" href={url} target="_blank" rel="noreferrer">
            Open in Power BI<ExternalLink size={15} aria-hidden="true" />
          </a>
        ) : (
          <a className="btn" href="/report/Data Hackathon 26.pbix" download>
            Download the .pbix file<Download size={15} aria-hidden="true" />
          </a>
        )}
      </section>

      <div className="row">
        <section className="grow stack" aria-label="Report preview" style={{ gap: 12 }}>
          {url ? (
            <div style={{ aspectRatio: '16 / 9', borderRadius: 14, overflow: 'hidden', border: '1px solid var(--line)' }}>
              <iframe
                title="Edu-Pulse education report (Power BI)"
                src={url}
                style={{ width: '100%', height: '100%', border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <figure style={{ margin: 0 }}>
              <img
                src="./powerbi.jpeg"
                alt="Power BI report page showing education indicators by country"
                style={{ maxWidth: '100%', height: 'auto', borderRadius: 14, border: '1px solid var(--line)' }}
              />
              <figcaption className="sub" style={{ marginTop: 8 }}>
                Screenshot of the analyst report. The interactive version is in the downloadable
                Power BI file and is not published online.
              </figcaption>
            </figure>
          )}
          <p className="sub">Country-level figures only. The report doesn't identify schools or students.</p>
        </section>

        <div className="side stack" style={{ maxWidth: 420, gap: 20 }}>
          <section className="card pad" aria-labelledby="pg-title" style={{ paddingTop: 20, paddingBottom: 12 }}>
            <h2 id="pg-title" className="h2" style={{ paddingBottom: 4 }}>What the report covers</h2>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {PAGES.map((p, i) => (
                <li key={p} className="check-row" style={{ alignItems: 'center' }}>
                  <span aria-hidden="true" style={{ flex: 'none', width: 28, height: 28, borderRadius: 8, display: 'grid', placeItems: 'center', background: 'var(--tint-3)', color: 'var(--accent)', fontWeight: 800, fontSize: 13 }}>{i + 1}</span>
                  {p}
                </li>
              ))}
            </ol>
          </section>
          <section className="card pad" style={{ paddingTop: 20, paddingBottom: 20 }}>
            <h2 className="h2">Use the app first</h2>
            <p style={{ margin: '8px 0 12px', color: 'var(--body)' }}>
              The ranking, country pages and AI briefs in Edu-Pulse use the same data.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link to="/where" className="btn primary">Go to the ranking</Link>
              <Link to="/data" className="btn">Data and limits</Link>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}