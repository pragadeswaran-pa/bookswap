import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { toImageUrl } from '../lib/env'
import type { Book } from '../types'
import { Button, Card, EmptyState, Input, Select, Skeleton } from '../components/ui'

export function BooksPage() {
  const [q, setQ] = useState('')
  const [condition, setCondition] = useState<'All' | 'New' | 'Used'>('All')
  const [nearby, setNearby] = useState(false)
  const [lat, setLat] = useState('19.076')
  const [lng, setLng] = useState('72.8777')
  const [radiusKm, setRadiusKm] = useState('10')

  const [items, setItems] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const query = useMemo(() => {
    const base: Record<string, any> = { page: 1, limit: 20, q: q || undefined, isAvailable: true }
    if (condition !== 'All') base.condition = condition
    if (nearby) {
      base.lat = lat
      base.lng = lng
      base.radiusKm = radiusKm
    }
    return base
  }, [q, condition, nearby, lat, lng, radiusKm])

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      setError('')
      const res = await api.get<Book[]>('/api/books', query, false)
      if (res.success) setItems(res.data as any)
      else setError(res.message)
      setLoading(false)
    })()
  }, [query])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-lg font-semibold">Book listings</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">Search, filter, and request trades.</div>
        </div>
        <Link className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700" to="/books/new">
          Add book
        </Link>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Search</div>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, author, genre..." />
          </div>
          <div>
            <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Condition</div>
            <Select value={condition} onChange={(e) => setCondition(e.target.value as any)}>
              <option value="All">All</option>
              <option value="New">New</option>
              <option value="Used">Used</option>
            </Select>
          </div>
          <div className="flex items-end gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={nearby} onChange={(e) => setNearby(e.target.checked)} />
              Nearby
            </label>
          </div>
        </div>

        {nearby ? (
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Lat</div>
              <Input value={lat} onChange={(e) => setLat(e.target.value)} />
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Lng</div>
              <Input value={lng} onChange={(e) => setLng(e.target.value)} />
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Radius (km)</div>
              <Input value={radiusKm} onChange={(e) => setRadiusKm(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button variant="ghost" type="button" onClick={() => setRadiusKm('10')}>
                Reset radius
              </Button>
            </div>
          </div>
        ) : null}
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
                <Skeleton className="h-16 w-16 rounded-lg" />
              </div>
            </Card>
          ))}
        </div>
      ) : null}
      {error ? <div className="rounded-xl bg-rose-50 p-4 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div> : null}

      {!loading && !error ? (
        items.length === 0 ? (
          <EmptyState title="No books found" subtitle="Try adjusting filters or add your first listing." action={{ to: '/books/new', label: 'Add a book' }} />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {items.map((b) => (
              <Link
                key={b._id}
                to={`/books/${b._id}`}
                className="rounded-xl border border-slate-200 bg-white p-4 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-semibold">{b.title}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-300">{b.author}</div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {b.genre ? `${b.genre} · ` : ''}
                      {b.condition} · {b.isAvailable ? 'Available' : 'Not available'}
                    </div>
                  </div>
                  {b.imageUrl ? (
                    <img
                      src={toImageUrl(b.imageUrl)}
                      alt=""
                      className="h-16 w-16 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-800"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-lg bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" />
                  )}
                </div>
              </Link>
            ))}
          </div>
        )
      ) : null}
    </div>
  )
}

