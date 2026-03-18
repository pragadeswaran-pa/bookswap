import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { clearTokens, getAccessToken, getRefreshToken, setAccessToken, setRefreshToken } from '../lib/storage'
import type { User } from '../types'

type AuthState = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (payload: {
    name: string
    email: string
    password: string
    city?: string
    pincode?: string
    lat?: number
    lng?: number
  }) => Promise<void>
  logout: () => Promise<void>
  refreshMe: () => Promise<void>
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshMe = async () => {
    const access = getAccessToken()
    const refresh = getRefreshToken()
    if (!access && !refresh) {
      setUser(null)
      return
    }
    const res = await api.get<User>('/api/auth/me')
    if (res.success) setUser(res.data as any)
    else setUser(null)
  }

  useEffect(() => {
    ;(async () => {
      try {
        await refreshMe()
      } finally {
        setLoading(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const login = async (email: string, password: string) => {
    const res = await api.post<any>('/api/auth/login', { email, password }, false)
    if (!res.success) throw new Error(res.message)
    setAccessToken(res.data.tokens.accessToken)
    setRefreshToken(res.data.tokens.refreshToken)
    await refreshMe()
  }

  const register = async (payload: {
    name: string
    email: string
    password: string
    city?: string
    pincode?: string
    lat?: number
    lng?: number
  }) => {
    const res = await api.post<any>('/api/auth/register', payload, false)
    if (!res.success) throw new Error(res.message)
    setAccessToken(res.data.tokens.accessToken)
    setRefreshToken(res.data.tokens.refreshToken)
    await refreshMe()
  }

  const logout = async () => {
    try {
      await api.post('/api/auth/logout', {})
    } finally {
      clearTokens()
      setUser(null)
    }
  }

  const value = useMemo<AuthState>(
    () => ({ user, loading, login, register, logout, refreshMe }),
    [user, loading],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth must be used within AuthProvider')
  return v
}

