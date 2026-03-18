import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { Notification, Trade } from '../types'
import { Card, EmptyState, Skeleton } from '../components/ui'

export function DashboardPage() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [notifs, setNotifs] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    ;(async () => {
      setError('')
      setLoading(true)
      try {
        const [t, n] = await Promise.all([
          api.get<Trade[]>('/api/trades', { page: 1, limit: 5 }),
          api.get<Notification[]>('/api/notifications', { page: 1, limit: 8 }),
        ])
        if (t.success) setTrades(t.data as any)
        if (n.success) setNotifs(n.data as any)
        if (!t.success) setError(t.message)
      } catch (e: any) {
        setError(e?.message || 'Failed to load')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  if (loading)
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <Skeleton className="h-4 w-24" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-8 w-full rounded-xl" />
            <Skeleton className="h-8 w-full rounded-xl" />
          </div>
        </Card>
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
            <div className="mt-3 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-3 w-10" />
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <Skeleton className="h-4 w-24" />
            <div className="mt-3 space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-xl" />
              ))}
            </div>
          </Card>
        </div>
      </div>
    )
  if (error) return <div className="rounded-xl bg-rose-50 p-4 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card>
        <div className="text-sm font-semibold">Quick actions</div>
        <div className="mt-3 grid gap-2">
          <Link className="rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-indigo-700" to="/books/new">
            Add a book
          </Link>
          <Link className="rounded-lg border border-slate-200 px-4 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900" to="/books">
            Browse books
          </Link>
        </div>
      </Card>

      <div className="lg:col-span-2">
        <Card>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Recent trades</div>
            <Link className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400" to="/trades">
              View all
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {trades.length === 0 ? (
              <EmptyState title="No trades yet" subtitle="Request a book to start chatting and exchanging." action={{ to: '/books', label: 'Browse books' }} />
            ) : (
              trades.map((t) => (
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
              ))
            )}
          </div>
        </Card>

        <div className="mt-4">
          <Card>
            <div className="text-sm font-semibold">Notifications</div>
            <div className="mt-3 space-y-2">
              {notifs.length === 0 ? (
                <div className="text-sm text-slate-500 dark:text-slate-400">No notifications.</div>
              ) : (
                notifs.map((n) => (
                  <div
                    key={n._id}
                    className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800"
                  >
                    <div className="font-medium">{n.title}</div>
                    {n.body ? <div className="text-xs text-slate-500 dark:text-slate-400">{n.body}</div> : null}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

