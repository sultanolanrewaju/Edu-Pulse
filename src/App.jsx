import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { SettingsProvider } from './lib/settings'
import Layout from './components/Layout'
import WherePage from './pages/WherePage'
import CountryPage from './pages/CountryPage'
import PlanPage from './pages/PlanPage'
import ReportPage from './pages/ReportPage'
import DataPage from './pages/DataPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/where" replace />} />
            <Route path="where" element={<WherePage />} />
            <Route path="country/:iso3" element={<CountryPage />} />
            <Route path="plan" element={<PlanPage />} />
            <Route path="report" element={<ReportPage />} />
            <Route path="data" element={<DataPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  )
}
