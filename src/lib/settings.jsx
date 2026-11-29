import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { DEFAULT_WEIGHTS } from './data'

// Weights are shared by every screen so the ranking, country profile and
// budget plan always agree. They are remembered in this browser only.
const KEY = 'edu-pulse.weights.v1'
const SettingsContext = createContext(null)

function loadWeights() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY))
    if (saved && ['a', 'r', 'l', 'g'].every((k) => Number.isFinite(saved[k]))) return saved
  } catch { /* storage unavailable: use defaults */ }
  return DEFAULT_WEIGHTS
}

export function SettingsProvider({ children }) {
  const [weights, setWeights] = useState(loadWeights)

  const save = useCallback((next) => {
    setWeights(next)
    try { window.localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* ignore */ }
  }, [])

  const setWeight = useCallback((key, value) => save({ ...weights, [key]: value }), [weights, save])
  const resetWeights = useCallback(() => save(DEFAULT_WEIGHTS), [save])
  const isDefault = ['a', 'r', 'l', 'g'].every((k) => weights[k] === DEFAULT_WEIGHTS[k])

  const value = useMemo(() => ({ weights, setWeight, resetWeights, isDefault }), [weights, setWeight, resetWeights, isDefault])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
