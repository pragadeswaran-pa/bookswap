import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { useAuth } from '../state/AuthContext'
import { useTheme } from '../state/ThemeContext'
import { Button } from './ui'

const nav = [
  { to: '/', label: 'Dashboard' },
  { to: '/books', label: 'Books' },
  { to: '/trades', label: 'Trades' },
  { to: '/chat', label: 'Chat' },
  { to: '/favorites', label: 'Favorites' },
  { to: '/profile', label: 'Profile' },
]

export function Layout() {
  const { user, logout } = useAuth()
  const { pref, setPref } = useTheme()

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-50">
      {/* Background gradient blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-gradient-to-br from-indigo-600/35 via-purple-500/25 to-fuchsia-500/25 blur-3xl" />
        <div className="absolute -right-40 top-52 h-80 w-80 rounded-full bg-gradient-to-tr from-fuchsia-500/30 via-pink-500/20 to-cyan-400/25 blur-3xl" />
        <div className="absolute bottom-[-6rem] left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/18 via-purple-500/10 to-transparent blur-3xl" />
      </div>
      <header className="sticky top-0 z-10 border-b border-slate-800/70 bg-gradient-to-r from-slate-950 via-slate-950 to-slate-900/95 shadow-[0_14px_40px_rgba(15,23,42,0.65)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 shadow-md">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="bg-gradient-to-r from-indigo-300 via-purple-300 to-fuchsia-300 bg-clip-text text-sm font-semibold leading-4 text-transparent sm:text-base">
                BookSwap
              </div>
              <div className="text-[11px] text-slate-400 sm:text-xs">Modern book exchange platform</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={pref}
              onChange={(e) => setPref(e.target.value as any)}
              className="rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-1 text-xs text-slate-200 shadow-sm ring-1 ring-slate-700 focus:border-purple-400 focus:outline-none focus:ring-purple-500/50"
              aria-label="Theme"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
            <div className="hidden text-sm text-slate-300 sm:block">{user?.name}</div>
            <Button variant="ghost" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-3">
          <nav className="flex flex-wrap gap-1 rounded-2xl bg-slate-900/60 p-1 text-xs shadow-inner ring-1 ring-slate-700/80 sm:text-sm">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-1.5 font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 text-white shadow-sm shadow-purple-500/40'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 py-6">
        {/* Soft glow behind main container */}
        <div className="pointer-events-none absolute inset-x-6 -z-10 top-8 h-64 rounded-[40px] bg-gradient-to-r from-indigo-500/18 via-purple-500/14 to-fuchsia-500/18 blur-3xl sm:inset-x-10" />
        <div className="rounded-3xl bg-slate-950/75 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.9)] ring-1 ring-slate-800/80 sm:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

