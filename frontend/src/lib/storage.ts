const KEY = {
  access: 'bookex_access_token',
  refresh: 'bookex_refresh_token',
  theme: 'bookex_theme',
}

export function getAccessToken() {
  return localStorage.getItem(KEY.access) || ''
}

export function setAccessToken(token: string) {
  localStorage.setItem(KEY.access, token)
}

export function getRefreshToken() {
  return localStorage.getItem(KEY.refresh) || ''
}

export function setRefreshToken(token: string) {
  localStorage.setItem(KEY.refresh, token)
}

export function clearTokens() {
  localStorage.removeItem(KEY.access)
  localStorage.removeItem(KEY.refresh)
}

export function getThemePref(): 'light' | 'dark' | 'system' {
  const v = localStorage.getItem(KEY.theme)
  if (v === 'light' || v === 'dark' || v === 'system') return v
  return 'system'
}

export function setThemePref(v: 'light' | 'dark' | 'system') {
  localStorage.setItem(KEY.theme, v)
}

