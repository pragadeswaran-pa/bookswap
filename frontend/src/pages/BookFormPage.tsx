import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Book } from '../types'
import { Button, Card, Input, Select, Spinner } from '../components/ui'

export function BookFormPage({ mode }: { mode: 'create' | 'edit' }) {
  const nav = useNavigate()
  const { bookId } = useParams()
  const [loading, setLoading] = useState(mode === 'edit')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [form, setForm] = useState({
    title: '',
    author: '',
    genre: '',
    condition: 'Used' as 'New' | 'Used',
    description: '',
    isAvailable: true,
  })

  useEffect(() => {
    ;(async () => {
      if (mode !== 'edit' || !bookId) return
      setLoading(true)
      const res = await api.get<Book>(`/api/books/${bookId}`, undefined, false)
      if (!res.success) setError(res.message)
      else {
        const b = res.data as any
        setForm({
          title: b.title || '',
          author: b.author || '',
          genre: b.genre || '',
          condition: b.condition || 'Used',
          description: b.description || '',
          isAvailable: !!b.isAvailable,
        })
      }
      setLoading(false)
    })()
  }, [mode, bookId])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      let id = bookId
      if (mode === 'create') {
        const res = await api.post<any>('/api/books', {
          title: form.title,
          author: form.author,
          genre: form.genre || undefined,
          condition: form.condition,
          description: form.description || undefined,
          isAvailable: form.isAvailable,
        })
        if (!res.success) throw new Error(res.message)
        id = res.data._id
      } else {
        const res = await api.patch<any>(`/api/books/${bookId}`, {
          title: form.title,
          author: form.author,
          genre: form.genre || undefined,
          condition: form.condition,
          description: form.description || undefined,
          isAvailable: form.isAvailable,
        })
        if (!res.success) throw new Error(res.message)
      }

      if (image && id) {
        const fd = new FormData()
        fd.append('image', image)
        const up = await api.postForm<any>(`/api/books/${id}/image`, fd)
        if (!up.success) throw new Error(up.message)
      }

      nav(`/books/${id}`)
    } catch (e: any) {
      setError(e?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner label="Loading book..." />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-semibold">{mode === 'create' ? 'Add book' : 'Edit book'}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">Keep listings clean and accurate.</div>
        </div>
        <Link className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400" to="/books">
          Back to books
        </Link>
      </div>

      <Card>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Title</div>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Author</div>
              <Input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Genre</div>
              <Input value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Condition</div>
              <Select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value as any })}>
                <option value="New">New</option>
                <option value="Used">Used</option>
              </Select>
            </div>
            <div className="md:col-span-2">
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Description</div>
              <textarea
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-indigo-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-900"
                rows={5}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              />
              <span className="text-sm">Available</span>
            </div>
            <div className="md:col-span-2">
              <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-300">Image</div>
              <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
            </div>
          </div>

          {error ? <div className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</div> : null}

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            {mode === 'edit' && bookId ? (
              <Button
                type="button"
                variant="ghost"
                onClick={async () => {
                  if (!confirm('Delete this book?')) return
                  const res = await api.del(`/api/books/${bookId}`)
                  if (res.success) nav('/books')
                  else setError(res.message)
                }}
              >
                Delete
              </Button>
            ) : null}
          </div>
        </form>
      </Card>
    </div>
  )
}

