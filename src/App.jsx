import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SettingsProvider } from './lib/settings'
import { setDataset } from './lib/data'
import { loadDataset } from './lib/api'
import Layout, { Mark } from './components/Layout'
import LandingPage from './pages/LandingPage'
import WherePage from './pages/WherePage'
import CountryPage from './pages/CountryPage'
import ComparePage from './pages/ComparePage'
import PlanPage from './pages/PlanPage'
import ReportPage from './pages/ReportPage'
import DataPage from './pages/DataPage'
import NotFoundPage from './pages/NotFoundPage'
import { TourProvider } from './components/Tour'
import { MotionConfig } from 'framer-motion'

// Loads the dataset (backend or bundled) once before any screen renders.
function DataGate({ children }) {
  const [state, setState] = useState({ status: 'loading' })
  useEffect(() => {
    let live = true
    loadDataset().then((result) => {
      if (!live) return
      setDataset(result.dataset)
      setState({ status: 'ready', source: result.source, error: result.error })
    })
    return () => { live = false }
  }, [])

  if (state.status === 'loading') {
    return (
      <div role="status" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', gap: 12, fontFamily: 'Figtree, sans-serif', color: 'var(--muted)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <Mark size={48} />
          <span>Loading education data…</span>
        </div>
      </div>
    )
  }
  return children(state)
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <SettingsProvider>
      <DataGate>
        {(data) => (
          <BrowserRouter>
            <TourProvider>
            <Routes>
              <Route element={<Layout dataSource={data.source} dataError={data.error} />}>
                <Route index element={<LandingPage />} />
                <Route path="where" element={<WherePage />} />
                <Route path="country/:iso3" element={<CountryPage />} />
                <Route path="compare" element={<ComparePage />} />
                <Route path="plan" element={<PlanPage />} />
                <Route path="report" element={<ReportPage />} />
                <Route path="data" element={<DataPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
            </TourProvider>
          </BrowserRouter>
        )}
      </DataGate>
    </SettingsProvider>
    </MotionConfig>
  )
}
