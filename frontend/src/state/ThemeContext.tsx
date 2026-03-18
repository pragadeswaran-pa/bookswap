import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getThemePref, setThemePref } from '../lib/storage'

type ThemePref = 'light' | 'dark' | 'system'
type ThemeCtx = { pref: ThemePref; setPref: (v: ThemePref) => void; isDark: boolean }

const Ctx = createContext<ThemeCtx | null>(null)

function computeIsDark(pref: ThemePref) {
  if (pref === 'dark') return true
  if (pref === 'light') return false
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [pref, setPrefState] = useState<ThemePref>(() => getThemePref())
  const [isDark, setIsDark] = useState(() => computeIsDark(pref))

  useEffect(() => {
    setThemePref(pref)
    const nextIsDark = computeIsDark(pref)
    setIsDark(nextIsDark)
    document.documentElement.classList.toggle('dark', nextIsDark)
  }, [pref])

  useEffect(() => {
    if (pref !== 'system') return
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return
    const onChange = () => setIsDark(computeIsDark('system'))
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [pref])

  const value = useMemo<ThemeCtx>(() => ({ pref, setPref: setPrefState, isDark }), [pref, isDark])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useTheme() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useTheme must be used within ThemeProvider')
  return v
}

