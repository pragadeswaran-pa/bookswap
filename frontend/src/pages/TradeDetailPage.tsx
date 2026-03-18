import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../state/AuthContext'
import type { Trade } from '../types'
import { Button, Card, Spinner } from '../components/ui'

export function TradeDetailPage() {
  const { tradeId } = useParams()
  const { user } = useAuth()
  const [trade, setTrade] = useState<Trade | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    if (!tradeId) return
    setLoading(true)
    setError('')
    const res = await api.get<Trade>(`/api/trades/${tradeId}`)
    if (res.success) setTrade(res.data as any)
    else setError(res.message)
    setLoading(false)
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tradeId])

  const act = async (action: 'accept' | 'reject' | 'confirm') => {
    if (!tradeId) return
    setBusy(true)
    setError('')
    const res = await api.post<Trade>(`/api/trades/${tradeId}/${action}`, {})
    if (!res.success) setError(res.message)
    await load()
    setBusy(false)
  }

  if (loading) return <Spinner label="Loading trade..." />
  if (error) return <div className="rounded-xl bg-rose-50 p-4 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>
  if (!trade) return null

  const isOwner = String(trade.owner?._id) === String(user?._id)
  const isRequester = String(trade.requester?._id) === String(user?._id)

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">Trade</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">Status: {trade.status}</div>
        </div>
        <Link className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400" to="/trades">
          Back
        </Link>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <div className="text-sm font-semibold">Requested book</div>
            <div className="mt-1 text-sm">{trade.requestedBook?.title}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{trade.requestedBook?.author}</div>
          </div>
          <div>
            <div className="text-sm font-semibold">Participants</div>
            <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Requester: {trade.requester?.name}
              <br />
              Owner: {trade.owner?.name}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {isOwner && trade.status === 'Pending' ? (
            <>
              <Button disabled={busy} onClick={() => act('accept')}>
                Accept
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => act('reject')}>
                Reject
              </Button>
            </>
          ) : null}

          {isRequester && trade.status === 'Accepted' ? (
            <Button disabled={busy} onClick={() => act('confirm')}>
              Confirm (complete trade)
            </Button>
          ) : null}

          <Link
            to={`/chat?tradeId=${trade._id}`}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
          >
            Open chat
          </Link>
        </div>
      </Card>

      <Card>
        <div className="text-sm font-semibold">Trade log</div>
        <div className="mt-3 space-y-2">
          {trade.logs?.length ? (
            trade.logs.map((l, idx) => (
              <div key={idx} className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
                <div className="font-medium">
                  {l.from} → {l.to}
                </div>
                {l.note ? <div className="text-xs text-slate-500 dark:text-slate-400">{l.note}</div> : null}
              </div>
            ))
          ) : (
            <div className="text-sm text-slate-500 dark:text-slate-400">No logs.</div>
          )}
        </div>
      </Card>
    </div>
  )
}

