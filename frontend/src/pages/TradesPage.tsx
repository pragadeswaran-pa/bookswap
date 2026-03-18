import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { Trade } from '../types'
import { Card, EmptyState, Skeleton } from '../components/ui'

export function TradesPage() {
  const [items, setItems] = useState<Trade[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      setError('')
      const res = await api.get<Trade[]>('/api/trades', { page: 1, limit: 30 })
      if (res.success) setItems(res.data as any)
      else setError(res.message)
      setLoading(false)
    })()
  }, [])

  if (loading)
    return (
      <div className="space-y-4">
        <div>
          <div className="text-2xl font-semibold tracking-tight text-slate-50">Trade requests</div>
          <div className="text-sm text-slate-400">Approve, confirm, and complete exchanges.</div>
        </div>
        <Card>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-xl">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-3 w-10" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    )
  if (error) return <div className="rounded-xl bg-rose-50 p-4 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold">Trade requests</div>
        <div className="text-sm text-slate-500 dark:text-slate-400">Approve, confirm, and complete exchanges.</div>
      </div>

      <Card>
        {items.length === 0 ? (
          <EmptyState title="No trades yet" subtitle="Go to Books and request a trade." action={{ to: '/books', label: 'Browse books' }} />
        ) : (
          <div className="space-y-2">
            {items.map((t) => (
              <Link
                key={t._id}
                to={`/trades/${t._id}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
              >
                <div>
                  <div className="text-sm font-medium">{t.requestedBook?.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Status: {t.status}</div>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Open</div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

