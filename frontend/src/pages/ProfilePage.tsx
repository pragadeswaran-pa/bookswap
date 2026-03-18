import React, { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { toImageUrl } from '../lib/env'
import { useAuth } from '../state/AuthContext'
import type { User } from '../types'
import { Button, Card, Input, Spinner } from '../components/ui'

export function ProfilePage() {
  const { refreshMe } = useAuth()
  const [me, setMe] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [form, setForm] = useState({ name: '', city: '', pincode: '', lat: '', lng: '' })

  const load = async () => {
    setLoading(true)
    setError('')
    const res = await api.get<User>('/api/users/me')
    if (res.success) {
      const u = res.data as any
      setMe(u)
      const coords = u.location?.coordinates
      setForm({
        name: u.name || '',
        city: u.city || '',
        pincode: u.pincode || '',
        lat: coords ? String(coords[1]) : '',
        lng: coords ? String(coords[0]) : '',
      })
    } else setError(res.message)
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      const body: any = {
        name: form.name.trim() || undefined,
        city: form.city.trim() || undefined,
        pincode: form.pincode.trim() || undefined,
      }
      if (form.lat && form.lng) {
        body.lat = Number(form.lat)
        body.lng = Number(form.lng)
      }
      const res = await api.patch<User>('/api/users/me', body)
      if (!res.success) throw new Error(res.message)

      if (image) {
        const fd = new FormData()
        fd.append('image', image)
        const up = await api.postForm<User>('/api/users/me/profile-image', fd)
        if (!up.success) throw new Error(up.message)
      }

      await refreshMe()
      await load()
    } catch (e: any) {
      setError(e?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner label="Loading profile..." />

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold">Profile</div>
        <div className="text-sm text-slate-500 dark:text-slate-400">Update your info and location.</div>
      </div>

      <Card>
        <div className="flex items-center gap-3">
          {me?.profileImage ? (
            <img src={toImageUrl(me.profileImage)} alt="" className="h-14 w-14 rounded-full object-cover ring-2 ring-indigo-500/80" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-semibold text-white">
              {me?.name?.[0]?.toUpperCase() || '?'}
            </div>
          )}
          <div>
            <div className="text-sm font-semibold">{me?.name}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{me?.email}</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Name</div>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">City</div>
            <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Pincode</div>
            <Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Lat</div>
              <Input value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Lng</div>
              <Input value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} />
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Profile image</div>
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
          </div>
        </div>

        {error ? <div className="mt-3 rounded-lg bg-rose-50 p-2 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div> : null}

        <div className="mt-4">
          <Button onClick={save} disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </Card>
    </div>
  )
}

