import { env } from './env'
import { clearTokens, getAccessToken, getRefreshToken, setAccessToken, setRefreshToken } from './storage'

export type ApiResult<T> = { success: true; data: T; meta?: any } | { success: false; message: string; details?: any }

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE'

let refreshInFlight: Promise<void> | null = null

async function refreshTokens() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw new Error('Missing refresh token')

  const res = await fetch(`${env.apiUrl}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })

  const json = (await res.json()) as any
  if (!res.ok || !json?.success) throw new Error(json?.message || 'Refresh failed')

  setAccessToken(json.data.tokens.accessToken)
  setRefreshToken(json.data.tokens.refreshToken)
}

async function ensureRefreshedOnce() {
  if (!refreshInFlight) {
    refreshInFlight = refreshTokens().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

async function request<T>(
  method: HttpMethod,
  path: string,
  opts?: { body?: any; query?: Record<string, any>; auth?: boolean; isForm?: boolean },
): Promise<ApiResult<T>> {
  const url = new URL(`${env.apiUrl}${path}`)
  if (opts?.query) {
    for (const [k, v] of Object.entries(opts.query)) {
      if (v === undefined || v === null || v === '') continue
      url.searchParams.set(k, String(v))
    }
  }

  const auth = opts?.auth !== false
  const headers: Record<string, string> = {}
  if (!opts?.isForm) headers['Content-Type'] = 'application/json'
  if (auth) {
    const token = getAccessToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const doFetch = async () => {
    const res = await fetch(url.toString(), {
      method,
      headers,
      body: opts?.body ? (opts.isForm ? opts.body : JSON.stringify(opts.body)) : undefined,
    })
    const json = (await res.json().catch(() => ({}))) as any
    if (!res.ok) {
      return { success: false as const, message: json?.message || 'Request failed', details: json?.details }
    }
    return json as ApiResult<T>
  }

  const first = await doFetch()
  if (!first.success && auth && /token/i.test(first.message)) {
    try {
      await ensureRefreshedOnce()
      return await doFetch()
    } catch (_e) {
      clearTokens()
      return first
    }
  }

  return first
}

export const api = {
  get: <T>(path: string, query?: Record<string, any>, auth?: boolean) => request<T>('GET', path, { query, auth }),
  post: <T>(path: string, body?: any, auth?: boolean) => request<T>('POST', path, { body, auth }),
  patch: <T>(path: string, body?: any, auth?: boolean) => request<T>('PATCH', path, { body, auth }),
  del: <T>(path: string, auth?: boolean) => request<T>('DELETE', path, { auth }),
  postForm: <T>(path: string, form: FormData) => request<T>('POST', path, { body: form, isForm: true }),
}

