import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { rankCountries, DATA } from '../lib/data'
import { useSettings } from '../lib/settings'
import { useTour } from './Tour'
import { BarChart3, Columns2, Compass, HandCoins, Menu, PlayCircle, X } from 'lucide-react'

export function Mark({ size = 40 }) {
  return (
    <svg role="img" aria-label="Edu-Pulse" width={size} height={size} viewBox="0 0 48 48">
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
  const firstRender = useRef(true)
  const [menuOpen, setMenuOpen] = useState(false)
  // Client-side route changes: update the title, close the menu and move focus to the new view.
  useEffect(() => {
    setMenuOpen(false)
    const h1 = [...document.querySelectorAll('main h1')].find((el) => el.offsetParent !== null)
    const name = h1?.textContent?.trim()
    document.title = name && location.pathname !== '/' ? `${name} · Edu-Pulse` : 'Edu-Pulse · Education priorities'
    if (firstRender.current) { firstRender.current = false; return }
    const target = h1 || document.getElementById('main')
    if (target) { if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }) }
  }, [location.pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])
  const topIso = useMemo(() => rankCountries(weights)[0]?.iso3 ?? 'TCD', [weights])
  const onCountry = location.pathname.startsWith('/country/')
  const whyTo = onCountry ? location.pathname : `/country/${topIso}`
  const tabClass = ({ isActive }) => `tab${isActive ? ' active' : ''}`
  const linkClass = ({ isActive }) => (isActive ? 'active' : undefined)
  const whyClass = () => (onCountry ? 'active' : undefined)
  const live = (
    <span className="live" title={dataSource === 'live' ? 'Data loaded from countries.json' : 'Data bundled with the app'}><i aria-hidden="true" />Live data · Education track</span>
  )

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="topbar">
        <header className="wrap">
          <NavLink to="/" className="brand" aria-label="Edu-Pulse home">
            <Mark />
            <span className="wordmark" aria-hidden="true">Edu-<b>Pulse</b></span>
          </NavLink>
          <nav className="tabs" aria-label="Main">
            <NavLink to="/where" className={tabClass}>Where</NavLink>
            <NavLink to={whyTo} className={() => `tab${onCountry ? ' active' : ''}`} aria-current={onCountry ? 'page' : undefined}>Why</NavLink>
            <NavLink to="/compare" className={tabClass}>Compare</NavLink>
            <NavLink to="/plan" className={tabClass}>What to do</NavLink>
            <NavLink to="/report" className={tabClass}>Full report</NavLink>
            <NavLink to="/data" className={tabClass}>Data and limits</NavLink>
          </nav>
          <div className="top-actions">
            <button type="button" className="btn tour-launch" onClick={tour.start} style={{ minHeight: 40 }}><PlayCircle size={16} aria-hidden="true" />Tour</button>
            {live}
          </div>
          <button type="button" className="menu-btn" aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((o) => !o)}>
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </header>
      </div>
      {menuOpen && (
        <nav id="mobile-menu" className="drawer" aria-label="Menu">
          <NavLink to="/where" className={linkClass}>Where<span aria-hidden="true">›</span></NavLink>
          <NavLink to={whyTo} className={whyClass} aria-current={onCountry ? 'page' : undefined}>Why<span aria-hidden="true">›</span></NavLink>
          <NavLink to="/compare" className={linkClass}>Compare<span aria-hidden="true">›</span></NavLink>
          <NavLink to="/plan" className={linkClass}>What to do<span aria-hidden="true">›</span></NavLink>
          <NavLink to="/report" className={linkClass}>Full report<span aria-hidden="true">›</span></NavLink>
          <NavLink to="/data" className={linkClass}>Data and limits<span aria-hidden="true">›</span></NavLink>
          <div className="drawer-foot">
            <button type="button" className="btn" onClick={() => { setMenuOpen(false); tour.start() }} style={{ minHeight: 48 }}><PlayCircle size={18} aria-hidden="true" />Take the 1-minute tour</button>
            <div style={{ display: 'flex', justifyContent: 'center' }}>{live}</div>
          </div>
        </nav>
      )}
      {dataError && (
        <div className="wrap" style={{ paddingTop: 16 }}>
          <div className="callout coral" role="status" style={{ fontSize: 14, padding: '10px 16px' }}>The latest data file couldn't be loaded, so you're seeing the copy bundled with the app. Everything still works.</div>
        </div>
      )}
      <main id="main" className="wrap page">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="wrap">
          <span>Edu-Pulse by Team Byteforce · 10Alytics Global Hackathon 2026 · Education track (SDG 4 and SDG 12)</span>
          <span>Data: Education track datasets{DATA.generatedAt ? ` · built ${DATA.generatedAt}` : ''}</span>
        </div>
      </footer>
      <nav className="tabbar" aria-label="Quick links">
        <NavLink to="/where" className={linkClass}><BarChart3 size={20} aria-hidden="true" />Where</NavLink>
        <NavLink to={whyTo} className={whyClass}><Compass size={20} aria-hidden="true" />Why</NavLink>
        <NavLink to="/compare" className={linkClass}><Columns2 size={20} aria-hidden="true" />Compare</NavLink>
        <NavLink to="/plan" className={linkClass}><HandCoins size={20} aria-hidden="true" />Plan</NavLink>
      </nav>
    </>
  )
}
