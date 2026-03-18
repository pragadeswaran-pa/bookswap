import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'
import { Button, Card, Input, Spinner } from '../components/ui'

export function LoginPage() {
  const nav = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('alice@example.com')
  const [password, setPassword] = useState('Password@123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email.trim(), password)
      nav('/')
    } catch (err: any) {
      setError(err?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-md">
        <div className="mb-6">
          <div className="text-2xl font-bold">Welcome back</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">Login to continue</div>
        </div>
        <Card>
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Email</div>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Password</div>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {error ? <div className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">{error}</div> : null}
            <div className="flex items-center justify-between">
              <Button type="submit" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </Button>
              {loading ? <Spinner /> : null}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300">
              New here?{' '}
              <Link className="font-medium text-indigo-600 hover:underline dark:text-indigo-400" to="/register">
                Create account
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}

