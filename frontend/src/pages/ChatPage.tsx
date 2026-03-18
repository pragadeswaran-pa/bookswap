import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { getSocket, resetSocket } from '../lib/socket'
import type { Message, Trade } from '../types'
import { useAuth } from '../state/AuthContext'
import { Button, Card, Input, Spinner } from '../components/ui'

export function ChatPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const tradeId = params.get('tradeId') || ''

  const [trades, setTrades] = useState<Trade[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [presence, setPresence] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const bottomRef = useRef<HTMLDivElement | null>(null)

  const activeTrade = useMemo(() => trades.find((t) => t._id === tradeId) || null, [trades, tradeId])
  const otherUser = useMemo(() => {
    if (!activeTrade || !user) return null
    return String(activeTrade.requester._id) === String(user._id) ? activeTrade.owner : activeTrade.requester
  }, [activeTrade, user])

  const loadTrades = async () => {
    const res = await api.get<Trade[]>('/api/trades', { page: 1, limit: 50 })
    if (!res.success) throw new Error(res.message)
    setTrades(res.data as any)
  }

  const loadMessages = async (tid: string) => {
    const res = await api.get<Message[]>('/api/messages', { tradeId: tid, page: 1, limit: 50 })
    if (!res.success) throw new Error(res.message)
    setMessages((res.data as any).slice().reverse())
  }

  useEffect(() => {
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        await loadTrades()
      } catch (e: any) {
        setError(e?.message || 'Failed to load trades')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  useEffect(() => {
    if (!tradeId) return
    ;(async () => {
      setError('')
      try {
        await loadMessages(tradeId)
        bottomRef.current?.scrollIntoView({ behavior: 'instant' as any })
      } catch (e: any) {
        setError(e?.message || 'Failed to load messages')
      }
    })()
  }, [tradeId])

  useEffect(() => {
    const s = getSocket()
    s.on('presence:update', (p: any) => {
      setPresence((prev) => ({ ...prev, [String(p.userId)]: !!p.online }))
    })
    s.on('chat:message', (m: any) => {
      if (!m?.trade) return
      if (String(m.trade) !== String(tradeId)) return
      setMessages((prev) => [...prev, m])
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
    })
    s.on('connect_error', () => {
      // token could have rotated; reconnect with latest
      resetSocket()
    })
    return () => {
      s.off('presence:update')
      s.off('chat:message')
      s.off('connect_error')
    }
  }, [tradeId])

  const send = async () => {
    if (!activeTrade || !otherUser) return
    const trimmed = text.trim()
    if (!trimmed) return
    setText('')
    const s = getSocket()
    s.emit('chat:send', { tradeId: activeTrade._id, toUserId: otherUser._id, text: trimmed }, (ack: any) => {
      if (!ack?.ok) setError(ack?.error || 'Failed to send')
    })
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card>
        <div className="text-sm font-semibold">Chats</div>
        {loading ? <div className="mt-3"><Spinner label="Loading..." /></div> : null}
        {error ? <div className="mt-3 rounded-lg bg-rose-50 p-2 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div> : null}
        <div className="mt-3 space-y-2">
          {trades.map((t) => {
            const other =
              user && String(t.requester._id) === String(user._id) ? t.owner : t.requester
            const online = presence[String(other?._id)] === true
            return (
              <button
                key={t._id}
                onClick={() => setParams({ tradeId: t._id })}
                className={`w-full rounded-lg border p-3 text-left ${
                  t._id === tradeId
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">{other?.name || 'Chat'}</div>
                  <div className={`h-2 w-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`} />
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.requestedBook?.title}</div>
              </button>
            )
          })}
        </div>
      </Card>

      <div className="lg:col-span-2">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">{otherUser ? `Chat with ${otherUser.name}` : 'Select a trade'}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{activeTrade ? `Trade: ${activeTrade.status}` : ''}</div>
            </div>
            {activeTrade ? (
              <Link className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400" to={`/trades/${activeTrade._id}`}>
                Trade details
              </Link>
            ) : null}
          </div>

          <div className="mt-4 h-[52vh] overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            {activeTrade ? (
              messages.length === 0 ? (
                <div className="text-sm text-slate-500 dark:text-slate-400">No messages yet. Say hi.</div>
              ) : (
                <div className="space-y-2">
                  {messages.map((m) => {
                    const mine = user && String(m.from?._id) === String(user._id)
                    return (
                      <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                            mine
                              ? 'bg-indigo-600 text-white'
                              : 'bg-white text-slate-900 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-800'
                          }`}
                        >
                          {m.text}
                          <div className={`mt-1 text-[10px] ${mine ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                            {new Date(m.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={bottomRef} />
                </div>
              )
            ) : (
              <div className="text-sm text-slate-500 dark:text-slate-400">Pick a trade on the left to start chatting.</div>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={activeTrade ? 'Type a message...' : 'Select a trade first'}
              disabled={!activeTrade}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void send()
                }
              }}
            />
            <Button onClick={send} disabled={!activeTrade}>
              Send
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

