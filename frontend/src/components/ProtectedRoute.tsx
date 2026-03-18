import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'
import { Spinner } from './ui'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner label="Loading session..." />
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

