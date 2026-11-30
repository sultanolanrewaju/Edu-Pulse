import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Copy, Sparkles } from 'lucide-react'
import { COUNTRIES, MEDIANS, MIN_YEAR, THEME, contributions, findCountry, fmtMillions, isRankable, rankCountries } from '../lib/data'
import { useSettings } from '../lib/settings'
import { Donut, OutOfSchoolChart } from '../components/Charts'
import { briefToText, draftBrief, fetchAiBrief } from '../lib/brief'
import { apiEnabled, fetchCountry } from '../lib/api'

export default function CountryPage() {
  const { iso3 } = useParams()
  const navigate = useNavigate()
  const { weights, isDefault } = useSettings()
  const base = findCountry(iso3)
  // When the backend is on, refresh this country from GET /api/countries/:iso3.
  const [fresh, setFresh] = useState(null)
  useEffect(() => {
    setFresh(null)
    if (!apiEnabled || !base) return
    const ctrl = new AbortController()
    fetchCountry(base.iso3, ctrl.signal).then((c) => { if (c && c.iso3 === base.iso3) setFresh(c) })
    return () => ctrl.abort()
  }, [base?.iso3])
  const country = fresh ? { ...base, ...fresh } : base
  const ranked = useMemo(() => rankCountries(weights), [weights])

  if (!country) {
    return (
      <section className="intro">
        <span className="eyebrow">Country not found</span>
        <h1 className="title">We don't have a profile for “{iso3}”</h1>
        <p className="lead">Edu-pulse covers Sub-Saharan Africa and South Asia. <Link to="/where">Go back to the ranking</Link> and pick a country.</p>
      </section>
    )
  }

  const rankInfo = ranked.find((c) => c.iso3 === country.iso3)
  const info = rankInfo ? { rank: rankInfo.rank, total: ranked.length, need: rankInfo.need } : null
  const parts = rankInfo ? contributions(country, weights) : []
  const peers = rankInfo ? ranked.filter((c) => c.need === rankInfo.need && c.iso3 !== country.iso3).slice(0, 3) : []
  const r = country.raw

  return (
    <>
      <div className="intro-row" style={{ alignItems: 'center' }}>
        <Link to="/where" className="btn" style={{ border: 0, paddingLeft: 0 }}><ArrowLeft size={16} aria-hidden="true" />Back to the ranking</Link>
        <label className="select-pill">Country
          <select value={country.iso3} onChange={(e) => navigate(`/country/${e.target.value}`)}>
            {COUNTRIES.map((c) => <option key={c.iso3} value={c.iso3}>{c.name}</option>)}
          </select>
        </label>
      </div>

      <section className="intro-row">
        <div className="intro" style={{ maxWidth: 800 }}>
          <span className="eyebrow">Why · country profile · {country.region}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
            <h1 className="title" style={{ fontSize: 'clamp(40px, 5vw, 60px)', lineHeight: 1 }}>{country.name}</h1>
            {info && <span className="score-badge"><b>{rankInfo.score}</b><span><strong>Rank {info.rank} of {info.total}</strong>Priority Index{isDefault ? ' · equal weights' : ' · your weights'}</span></span>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            {info && <span className="chip need">Largest need: {THEME[info.need].label.toLowerCase()}</span>}
            <span className="chip" style={{ background: 'var(--card)', boxShadow: 'var(--shadow-border)', color: 'var(--text-2)' }}>Data on {country.themesAvailable ?? '—'} of 4 themes</span>
            {country.cluster?.label && <span className="chip" style={{ background: 'var(--tint-3)', color: 'var(--accent-dark)' }} title={country.cluster.description || undefined}>Group: {country.cluster.label}</span>}
          </div>
          <p className="lead">{headline(country, info)}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Link to={`/compare?c=${country.iso3}${peers.length ? ',' + peers[0].iso3 : ''}`} className="btn" style={{ minHeight: 48 }}>Compare</Link>
          {info && <Link to="/plan" className="btn primary" style={{ minHeight: 48 }}>Plan support →</Link>}
        </div>
      </section>

      {!isRankable(country) && (
        <div className="callout coral">
          <h2>Not ranked yet</h2>
          <p>{country.name} has data for fewer than 3 of the 4 themes from {MIN_YEAR} or later, so it isn't in the Priority Index. The figures we do have are below.</p>
        </div>
      )}

      <section className="kpis" aria-label="Theme indicators">
        <ThemeKpi k="a" highlight={info?.need === 'a'} value={r.noEdu != null ? `${Math.round(r.noEdu)}%` : null}
          text={r.noEdu != null ? `with no formal education (${r.noEduYear}). Median ${MEDIANS.noEdu ?? '—'}%.${r.noEdu2015 != null ? ` ${r.noEdu2015}% in 2015.` : ''}` : 'No data'} />
        <ThemeKpi k="r" highlight={info?.need === 'r'} value={r.retGap != null ? <>{Math.round(r.retGap)} <small>pts</small></> : null}
          text={r.retGap != null ? (r.primNER != null ? `gap: ${Math.round(r.primNER)}% in primary vs ${Math.round(r.secNER)}% in secondary (${r.nerYear}).` : `secondary net enrolment below primary (${r.nerYear}).`) + ` Median ${MEDIANS.retGap != null ? Math.round(MEDIANS.retGap) : '—'} pts.` : `No enrolment data from ${MIN_YEAR} or later`} />
        <ThemeKpi k="l" highlight={info?.need === 'l'} value={r.lays != null ? <>{r.lays.toFixed(1)} <small>yrs</small></> : null}
          text={r.lays != null ? `learning-adjusted schooling (${r.laysYear}). Median ${MEDIANS.lays?.toFixed(1) ?? '—'}.${r.laysFirst != null ? ` ${r.laysFirst.toFixed(1)} in ${r.laysFirstYear}.` : ''}` : 'No data'} />
        <ThemeKpi k="g" highlight={info?.need === 'g'} value={r.genderGap != null ? <>{Math.max(0, Math.round(r.genderGap))} <small>pts</small></> : null}
          text={r.genderGap != null ? (r.genderGap > 0 ? (r.secF != null ? `girls behind boys in secondary: ${Math.round(r.secF)}% vs ${Math.round(r.secM)}% (${r.nerYear}).` : `girls behind boys in secondary net enrolment (${r.genderYear ?? r.nerYear}).`) + (MEDIANS.genderGap != null ? ` Median ${Math.round(MEDIANS.genderGap)} pts.` : '') : `no gap against girls in secondary (${r.genderYear ?? r.nerYear}).`) : `No enrolment data from ${MIN_YEAR} or later`} />
      </section>

      <div className="row stretch">
        <section className="card pad grow stack" aria-labelledby="t-title">
          <div className="stack" style={{ gap: 4, maxWidth: 680 }}>
            <h2 id="t-title" className="h2">{trendTitle(country)}</h2>
            <p className="sub">Primary-age children out of school.{r.oos != null && r.oosF != null ? ` ${Math.round((r.oosF / r.oos) * 100)}% are girls (${r.oosYear}).` : ''} {country.forecast ? `Dashed columns are the ${country.forecast.method || 'model'} forecast; the lines show its range.` : `Dashed columns continue the trend since ${MIN_YEAR}.`} It's a projection, not a forecast of policy outcomes.</p>
          </div>
          <OutOfSchoolChart series={country.oosSeries} forecast={country.forecast} />
          <div className="legend">
            <span><span className="dot" style={{ borderRadius: 3, background: 'repeating-linear-gradient(135deg,#f8d9c2 0 3px,#fff1e4 3px 6px)' }} />Reported</span>
            <span><span className="dot" style={{ borderRadius: 3, background: 'var(--brand)' }} />Latest year</span>
            <span><span className="dot" style={{ borderRadius: 3, border: '1.5px dashed var(--wheat-deep)' }} />{country.forecast ? 'Forecast with range' : 'Trend projection'}</span>
          </div>
        </section>

        {info && (
          <section className="card pad side stack" aria-labelledby="c-title">
            <div className="stack" style={{ gap: 4 }}>
              <h2 id="c-title" className="h2">Why it ranks here</h2>
              <p className="sub">Each theme's share of the index, with your weights</p>
              {!isDefault && country.backend?.priorityIndex != null && <p className="sub">With equal weights: index {Math.round(country.backend.priorityIndex)}, rank {country.backend.rank} (from the API).</p>}
            </div>
            <div style={{ display: 'grid', placeItems: 'center' }}>
              <Donut parts={parts} size={190} hole={122} label={parts.map((p) => `${p.label} ${p.share}%`).join(', ')}>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <strong style={{ fontSize: 36 }}>{rankInfo.score}</strong>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>Priority Index</span>
                </span>
              </Donut>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px 16px', fontSize: 13, color: 'var(--text-2)' }}>
              {parts.map((p) => <span key={p.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="dot" style={{ width: 8, height: 8, background: p.color }} />{p.label}<strong style={{ marginLeft: 'auto', color: 'var(--ink)' }}>{p.share}%</strong></span>)}
            </div>
            {peers.length > 0 && (
              <>
                <div style={{ height: 1, background: 'var(--line-soft)' }} />
                <div>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text-2)', padding: '0 10px 4px' }}>Also a {THEME[info.need].label.toLowerCase()} gap first</span>
                  {peers.map((p) => (
                    <Link key={p.iso3} className="peer" to={`/country/${p.iso3}`}>
                      <span className="avatar" aria-hidden="true">{p.iso3}</span>
                      <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}><strong style={{ fontWeight: 600 }}>{p.name}</strong><span style={{ fontSize: 12, color: 'var(--muted)' }}>Rank {p.rank}</span></span>
                      <strong style={{ fontSize: 17 }}>{p.score}</strong>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </div>

      <CountryBrief country={country} info={info} />
    </>
  )
}

function ThemeKpi({ k, value, text, highlight }) {
  const t = THEME[k]
  return (
    <div className={`kpi${highlight ? ' hl' : ''}`}>
      <span className="klabel" style={highlight ? { color: 'var(--ink)' } : undefined}><span className="dot" style={{ background: t.color }} />{t.label}{highlight ? ' · largest need' : ''}</span>
      <span className="kv">{value ?? <span className="dim">—</span>}</span>
      <span className="kl">{text}</span>
    </div>
  )
}

function CountryBrief({ country, info }) {
  const draft = useMemo(() => draftBrief(country, info), [country, info])
  const [ai, setAi] = useState({ status: 'idle', text: null })
  const apiOn = apiEnabled
  const [copied, setCopied] = useState(false)

  const load = (signal) => {
    if (!apiOn) return
    setAi({ status: 'loading', text: null })
    fetchAiBrief(country, info, signal)
      .then((res) => setAi({ status: res ? 'done' : 'error', text: res?.text ?? null, ai: res?.ai ?? false, source: res?.source ?? null }))
      .catch((e) => { if (e.name !== 'AbortError') setAi({ status: 'error', text: null }) })
  }
  useEffect(() => {
    const ctrl = new AbortController()
    load(ctrl.signal)
    return () => ctrl.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country.iso3, info?.rank])

  const copy = async () => {
    const text = ai.text || briefToText(draft)
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ }
  }
  const usingAi = ai.status === 'done' && ai.text

  return (
    <section className="callout stack" aria-labelledby="brief-title" style={{ padding: '24px 26px', gap: 14 }}>
      <div className="card-head" style={{ alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 10, display: 'grid', placeItems: 'center', background: 'var(--ink)', color: 'var(--wheat)' }}><Sparkles size={18} /></span>
          <h2 id="brief-title" className="h2">Country brief</h2>
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }} aria-live="polite">
          {ai.status === 'loading' ? 'Writing with AI…' : usingAi ? (ai.source === 'ai' ? 'Written by AI from the figures on this page' : ai.ai ? 'From the Edu-pulse API' : 'Short summary from the Edu-pulse API (AI unavailable)') : apiOn && ai.status === 'error' ? 'AI unavailable · showing the drafted brief' : 'Drafted from the figures on this page · every number is tagged with its year'}
        </span>
      </div>
      {usingAi ? (
        ai.text.split(/\n{2,}/).map((p, i) => <p key={i} style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--body)', maxWidth: 900 }}>{p}</p>)
      ) : (
        draft.map((p, i) => (
          <p key={i} style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--body)', maxWidth: 900 }}>
            {p.map((s, j) => s.strong ? <strong key={j}>{s.text}</strong> : <span key={j}>{s.text}{s.year && <span className="src">{s.year}</span>}</span>)}
          </p>
        ))
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} className="no-print">
        {apiOn && <button type="button" className="btn" onClick={() => load()} disabled={ai.status === 'loading'}>Regenerate</button>}
        <button type="button" className="btn" onClick={copy}><Copy size={15} aria-hidden="true" />{copied ? 'Copied' : 'Copy brief'}</button>
      </div>
    </section>
  )
}

function headline(c, info) {
  const r = c.raw
  const bits = []
  if (r.lays != null) bits.push(`Children get ${r.lays.toFixed(1)} years of learning-adjusted schooling`)
  if (r.secNER != null) bits.push(`${Math.round(r.secNER)}% of secondary-age children are in secondary school`)
  else if (r.retGap != null) bits.push(`secondary enrolment is ${Math.round(r.retGap)} points below primary`)
  const lead = info ? `${c.name} ranks ${info.rank} of ${info.total} on combined need. ` : ''
  return lead + (bits.length ? bits.join(', and ') + '.' : 'Data for this country is limited.')
}

function trendTitle(c) {
  const s = c.oosSeries
  if (s.length < 2) return 'Children out of school'
  const [y0, v0] = s[0]
  const [y1, v1] = s[s.length - 1]
  const dir = v1 > v0 ? 'rose' : v1 < v0 ? 'fell' : 'held'
  return `Out-of-school children ${dir} from ${fmtMillions(v0)} in ${y0} to ${fmtMillions(v1)} in ${y1}`
}
