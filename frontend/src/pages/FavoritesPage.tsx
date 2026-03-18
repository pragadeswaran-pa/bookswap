import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { toImageUrl } from '../lib/env'
import type { Book } from '../types'
import { Button, Card, EmptyState, Spinner } from '../components/ui'

export function FavoritesPage() {
  const [items, setItems] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    const res = await api.get<Book[]>('/api/users/me/favorites')
    if (res.success) setItems(res.data as any)
    else setError(res.message)
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [])

  if (loading) return <Spinner label="Loading favorites..." />
  if (error) return <div className="rounded-xl bg-rose-50 p-4 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold">Favorites</div>
        <div className="text-sm text-slate-500 dark:text-slate-400">Books you bookmarked.</div>
      </div>

      <Card>
        {items.length === 0 ? (
          <EmptyState title="No favorites yet" subtitle="Bookmark books to find them quickly later." action={{ to: '/books', label: 'Browse books' }} />
        ) : (
          <div className="space-y-2">
            {items.map((b) => (
              <div
                key={b._id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/40 p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  {b.imageUrl ? (
                    <img
                      src={toImageUrl(b.imageUrl)}
                      alt=""
                      className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-lg bg-slate-200 dark:bg-slate-700" />
                  )}
                  <Link className="text-sm font-medium hover:underline" to={`/books/${b._id}`}>
                    {b.title}
                  </Link>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{b.author}</div>
                </div>
                <Button
                  variant="ghost"
                  onClick={async () => {
                    await api.post(`/api/users/me/favorites/${b._id}`, {})
                    await load()
                  }}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

