import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { DEFAULT_WEIGHTS, rankCountries } from '../lib/data'

// A short guided demo: five stops that show a judge or first-time visitor
// the whole decision loop in about a minute.
const KEY = 'edu-pulse.tour'
const TourContext = createContext(null)

function steps() {
  const top = rankCountries(DEFAULT_WEIGHTS)[0]
  const name = top?.name ?? 'the top country'
  return [
    { path: '/where', title: 'Find: where need is greatest', text: `Every ranked country scored on access, retention, learning and gender. Move a weight above the table and the ranking re-orders. ${name} leads with equal weights.` },
    { path: `/country/${top?.iso3 ?? 'TCD'}`, title: `Understand: why ${name} ranks first`, text: 'Each theme against the regional median, the out-of-school trend with a projection, and a brief that only uses these figures, each with its year.' },
    { path: `/compare?c=${rankCountries(DEFAULT_WEIGHTS).slice(0, 3).map((c) => c.iso3).join(',')}`, title: 'Compare the top three', text: 'Side by side, so a planner can see whether the need is access, learning, retention or girls falling behind.' },
    { path: '/plan', title: 'Fund: what a budget achieves', text: 'Split a budget between reusable learning materials and retention support. See material sets, learners kept in school and money saved on single-use materials.' },
    { path: '/data', title: 'Trust: the data and its limits', text: 'Sources, coverage, the live API status and exactly what this country-level data can and can’t tell you.' },
  ]
}

export function TourProvider({ children }) {
  const [index, setIndex] = useState(() => {
    try { const v = window.sessionStorage.getItem(KEY); return v === null ? null : Number(v) } catch { return null }
  })
  const navigate = useNavigate()
  const list = useMemo(steps, [])

  const go = useCallback((i) => {
    if (i === null || i < 0 || i >= list.length) {
      setIndex(null)
      try { window.sessionStorage.removeItem(KEY) } catch { /* ignore */ }
      return
    }
    setIndex(i)
    try { window.sessionStorage.setItem(KEY, String(i)) } catch { /* ignore */ }
    navigate(list[i].path)
    window.scrollTo({ top: 0 })
  }, [list, navigate])

  const value = useMemo(() => ({ index, steps: list, start: () => go(0), go, stop: () => go(null) }), [index, list, go])
  return <TourContext.Provider value={value}>{children}<TourCard /></TourContext.Provider>
}

export function useTour() {
  return useContext(TourContext)
}

function TourCard() {
  const { index, steps: list, go, stop } = useTour()
  const location = useLocation()
  useEffect(() => {
    if (index === null) return
    const onKey = (e) => { if (e.key === 'Escape') stop() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, stop])
  if (index === null) return null
  const step = list[index]
  const last = index === list.length - 1
  const offPath = !location.pathname.startsWith(step.path.split('?')[0])

  return (
    <aside className="tour" role="dialog" aria-modal="false" aria-labelledby="tour-title" aria-live="polite">
      <div className="tour-top">
        <span className="tour-count">Tour · {index + 1} of {list.length}</span>
        <button type="button" className="tour-x" onClick={stop} aria-label="End the tour"><X size={16} /></button>
      </div>
      <div className="tour-dots" aria-hidden="true">{list.map((_, i) => <i key={i} className={i <= index ? 'on' : ''} />)}</div>
      <h2 id="tour-title" className="tour-title">{step.title}</h2>
      <p className="tour-text">{step.text}</p>
      <div className="tour-actions">
        {index > 0 && <button type="button" className="btn" onClick={() => go(index - 1)}><ArrowLeft size={15} aria-hidden="true" />Back</button>}
        {offPath && <button type="button" className="btn" onClick={() => go(index)}>Return to this stop</button>}
        <button type="button" className="btn primary" onClick={() => (last ? stop() : go(index + 1))}>{last ? 'Finish' : 'Next'}{!last && <ArrowRight size={15} aria-hidden="true" />}</button>
      </div>
    </aside>
  )
}
