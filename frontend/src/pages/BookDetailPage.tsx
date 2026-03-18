import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { toImageUrl } from '../lib/env'
import type { Book } from '../types'
import { useAuth } from '../state/AuthContext'
import { Button, Card, Spinner } from '../components/ui'

export function BookDetailPage() {
  const { bookId } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [favLoading, setFavLoading] = useState(false)

  useEffect(() => {
    ;(async () => {
      if (!bookId) return
      setLoading(true)
      setError('')
      const res = await api.get<Book>(`/api/books/${bookId}`, undefined, false)
      if (res.success) setBook(res.data as any)
      else setError(res.message)
      setLoading(false)
    })()
  }, [bookId])

  const requestTrade = async () => {
    if (!bookId) return
    setActionLoading(true)
    try {
      const res = await api.post<any>('/api/trades', { requestedBookId: bookId, note: 'Interested!' })
      if (!res.success) throw new Error(res.message)
      nav(`/trades/${res.data._id}`)
    } catch (e: any) {
      setError(e?.message || 'Failed to create trade')
    } finally {
      setActionLoading(false)
    }
  }

  const toggleFavorite = async () => {
    if (!bookId) return
    setFavLoading(true)
    try {
      await api.post(`/api/users/me/favorites/${bookId}`, {})
    } finally {
      setFavLoading(false)
    }
  }

  if (loading) return <Spinner label="Loading book..." />
  if (error) return <div className="rounded-xl bg-rose-50 p-4 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>
  if (!book) return null

  const isOwner = String(book.owner?._id) === String(user?._id)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">{book.title}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">{book.author}</div>
        </div>
        {isOwner ? (
          <Link className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900" to={`/books/${book._id}/edit`}>
            Edit
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <Button onClick={requestTrade} disabled={actionLoading || !book.isAvailable}>
              {book.isAvailable ? (actionLoading ? 'Requesting...' : 'Request trade') : 'Not available'}
            </Button>
            <Button variant="ghost" onClick={toggleFavorite} disabled={favLoading}>
              {favLoading ? 'Saving...' : 'Favorite'}
            </Button>
          </div>
        )}
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-1">
            {book.imageUrl ? (
              <img src={toImageUrl(book.imageUrl)} alt="" className="w-full rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-800" />
            ) : (
              <div className="aspect-square w-full rounded-xl bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" />
            )}
          </div>
          <div className="md:col-span-2 space-y-2">
            <div className="text-sm">
              <span className="font-medium">Genre:</span> {book.genre || '—'}
            </div>
            <div className="text-sm">
              <span className="font-medium">Condition:</span> {book.condition}
            </div>
            <div className="text-sm">
              <span className="font-medium">Availability:</span> {book.isAvailable ? 'Available' : 'Not available'}
            </div>
            <div className="pt-2 text-sm text-slate-600 dark:text-slate-300">{book.description || 'No description.'}</div>

            <div className="mt-4 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <div className="text-sm font-semibold">Owner</div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">{book.owner?.name}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {book.owner?.city ? `${book.owner.city} ` : ''}
                {book.owner?.pincode ? `(${book.owner.pincode})` : ''}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

