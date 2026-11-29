import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useMemo } from 'react'
import { rankCountries, DATA } from '../lib/data'
import { useSettings } from '../lib/settings'
import { useTour } from './Tour'
import { PlayCircle } from 'lucide-react'

export function Mark({ size = 40 }) {
  return (
    <svg role="img" aria-label="Edu-pulse" width={size} height={size} viewBox="0 0 48 48">
      <rect width="48" height="48" rx="14" fill="#ff6115" />
      <rect x="10" y="27" width="7" height="11" rx="3.5" fill="#1d1712" />
      <rect x="20.5" y="21" width="7" height="17" rx="3.5" fill="#1d1712" />
      <rect x="31" y="15" width="7" height="23" rx="3.5" fill="#1d1712" />
      <path d="M34.5 14c0-5 3-8.5 8-8.5 0 5-3 8.5-8 8.5Z" fill="#1d1712" />
      <path d="M34.5 14c0-3.6-2.4-6-6-6 0 3.6 2.4 6 6 6Z" fill="#1d1712" />
    </svg>
  )
}

export default function Layout({ dataSource = 'bundled', dataError }) {
  const { weights } = useSettings()
  const tour = useTour()
  const location = useLocation()
  const topIso = useMemo(() => rankCountries(weights)[0]?.iso3 ?? 'TCD', [weights])
  const onCountry = location.pathname.startsWith('/country/')
  const tabClass = ({ isActive }) => `tab${isActive ? ' active' : ''}`

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="topbar">
        <header className="wrap">
          <NavLink to="/" className="brand" aria-label="Edu-pulse home">
            <Mark />
            <span className="wordmark" aria-hidden="true">edu-<b>pulse</b></span>
          </NavLink>
          <nav className="tabs" aria-label="Main">
            <NavLink to="/where" className={tabClass}>Where</NavLink>
            <NavLink to={onCountry ? location.pathname : `/country/${topIso}`} className={() => `tab${onCountry ? ' active' : ''}`} aria-current={onCountry ? 'page' : undefined}>Why</NavLink>
            <NavLink to="/compare" className={tabClass}>Compare</NavLink>
            <NavLink to="/plan" className={tabClass}>What to do</NavLink>
            <NavLink to="/report" className={tabClass}>Full report</NavLink>
            <NavLink to="/data" className={tabClass}>Data and limits</NavLink>
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" className="btn tour-launch" onClick={tour.start} style={{ minHeight: 40 }}><PlayCircle size={16} aria-hidden="true" />Tour</button>
            <span className="live" title={dataSource === 'api' ? 'Data loaded from the Edu-pulse API' : 'Data bundled with the app'}><i aria-hidden="true" />Live data · Education track</span>
          </div>
        </header>
      </div>
      {dataError && (
        <div className="wrap" style={{ paddingTop: 16 }}>
          <div className="callout coral" role="status" style={{ fontSize: 14, padding: '10px 16px' }}>The Edu-pulse API couldn't be reached, so you're seeing the data bundled with the app. Everything still works.</div>
        </div>
      )}
      <main id="main" className="wrap page">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="wrap">
          <span>Edu-pulse by Team Byteforce · 10Alytics Global Hackathon 2026 · Education track (SDG 4 and SDG 12)</span>
          <span>Data: Education track datasets{DATA.generatedAt ? ` · built ${DATA.generatedAt}` : ''}</span>
        </div>
      </footer>
    </>
  )
}
