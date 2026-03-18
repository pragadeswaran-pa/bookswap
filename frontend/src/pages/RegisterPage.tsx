import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'
import { Button, Card, Input, Spinner } from '../components/ui'

export function RegisterPage() {
  const nav = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({
    name: 'Alice',
    email: 'alice@example.com',
    password: 'Password@123',
    city: 'Mumbai',
    pincode: '400001',
    lat: '19.076',
    lng: '72.8777',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        city: form.city.trim(),
        pincode: form.pincode.trim(),
        lat: form.lat ? Number(form.lat) : undefined,
        lng: form.lng ? Number(form.lng) : undefined,
      })
      nav('/')
    } catch (err: any) {
      setError(err?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-md">
        <div className="mb-6">
          <div className="text-2xl font-bold">Create account</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">Start exchanging books nearby</div>
        </div>
        <Card>
          <form onSubmit={onSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Name</div>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Email</div>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Password</div>
                <Input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">City</div>
                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Pincode</div>
                <Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Lat</div>
                <Input value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Lng</div>
                <Input value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} />
              </div>
            </div>
            {error ? <div className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">{error}</div> : null}
            <div className="flex items-center justify-between">
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create'}
              </Button>
              {loading ? <Spinner /> : null}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300">
              Already have an account?{' '}
              <Link className="font-medium text-indigo-600 hover:underline dark:text-indigo-400" to="/login">
                Login
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}

