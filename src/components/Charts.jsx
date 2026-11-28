import { fmtMillions, trendProjection } from '../lib/data'

// Ring chart from a list of { label, share, color }.
export function Donut({ parts, size = 196, hole = 124, label, children }) {
  let start = 0
  const stops = parts.filter((p) => p.share > 0).map((p) => {
    const seg = `${p.color} ${start}% ${start + p.share}%`
    start += p.share
    return seg
  })
  const background = stops.length ? `conic-gradient(${stops.join(',')}${start < 100 ? `,#f3ebdd ${start}% 100%` : ''})` : 'var(--hatch)'
  return (
    <div className="donut" role="img" aria-label={label} style={{ width: size, height: size, background }}>
      <div className="donut-hole" style={{ width: hole, height: hole }}>{children}</div>
    </div>
  )
}

// Need cell for the ranking table: brighter wheat means greater need.
export function HeatCell({ value, title }) {
  let style
  if (value === null) style = { background: 'var(--hatch)', color: 'var(--muted)', fontWeight: 500 }
  else if (value >= 85) style = { background: '#8a6420', color: '#fff' }
  else if (value >= 65) style = { background: '#c8a15a', color: '#221f1b' }
  else if (value >= 40) style = { background: '#e6cfa0', color: '#221f1b' }
  else style = { background: '#f3ebdd', color: '#4a4238', fontWeight: 600 }
  return (
    <span className="heat" style={style} title={title}>
      {value === null ? '—' : Math.round(value)}
      <span className="sr-only">{`. ${title}`}</span>
    </span>
  )
}

// Out-of-school counts as columns, a gap marker where years are missing,
// the latest year highlighted, and dashed trend columns.
export function OutOfSchoolChart({ series }) {
  if (!series.length) return <p className="sub">No out-of-school figures for this country.</p>
  const recent = series.slice(-12)
  const proj = trendProjection(series)
  const items = []
  recent.forEach(([y, v], i) => {
    const prev = recent[i - 1]
    if (prev && y - prev[0] > 2) items.push({ kind: 'gap', label: `${String(prev[0] + 1).slice(2)}–${String(y - 1).slice(2)}` })
    items.push({ kind: i === recent.length - 1 ? 'latest' : 'bar', year: y, value: v })
  })
  proj?.points.forEach(([y, v]) => items.push({ kind: 'proj', year: y, value: v }))
  const max = Math.max(...items.filter((d) => d.value != null).map((d) => d.value))
  const step = niceStep(max / 4)
  const top = step * 4
  const latest = recent[recent.length - 1]
  const first = recent[0]
  const desc = `Children out of school: ${fmtMillions(first[1])} in ${first[0]}, ${fmtMillions(latest[1])} in ${latest[0]}` +
    (proj ? `. Trend from ${proj.from}–${proj.to}: about ${fmtMillions(proj.points[1][1])} by ${proj.points[1][0]}.` : '.')
  return (
    <div className="cols" role="img" aria-label={desc}>
      <div className="cols-axis" aria-hidden="true">
        {[4, 3, 2, 1, 0].map((i) => <span key={i}>{i === 0 ? '0' : axisLabel(step * i)}</span>)}
      </div>
      <div className="cols-plot">
        {items.map((d, i) => d.kind === 'gap' ? (
          <div className="col" key={`g${i}`}><span className="col-gap">no data</span><span className="col-yr">{d.label}</span></div>
        ) : (
          <div className="col" key={`${d.kind}${d.year}`}>
            {d.kind === 'latest' && <span className="col-tip"><span>{d.year} · latest</span><strong>{fmtMillions(d.value)}</strong></span>}
            <span className={`col-bar${d.kind === 'latest' ? ' latest' : ''}${d.kind === 'proj' ? ' proj' : ''}`} style={{ height: `${(d.value / top) * 100}%` }} />
            <span className="col-yr" style={d.kind === 'latest' ? { color: 'var(--ink)', fontWeight: 700 } : undefined}>{d.year}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function axisLabel(v) {
  if (v >= 1e6) return `${+(v / 1e6).toFixed(2)}M`
  if (v >= 1e3) return `${+(v / 1e3).toFixed(1)}K`
  return String(v)
}

function niceStep(raw) {
  const pow = 10 ** Math.floor(Math.log10(raw || 1))
  const n = raw / pow
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return nice * pow
}
