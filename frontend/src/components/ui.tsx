import React from 'react'
import { Link } from 'react-router-dom'

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-purple-500 dark:border-slate-700 dark:border-t-purple-300" />
      {label ? <span>{label}</span> : null}
    </div>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70 ${className}`} />
}

type ButtonVariant = 'primary' | 'ghost' | 'outline'

export function Button(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant
  },
) {
  const { className = '', variant = 'primary', ...rest } = props
  const base =
    'inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none'

  const styles: Record<ButtonVariant, string> = {
    primary:
      'bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 text-white shadow-md hover:shadow-lg hover:brightness-[1.05] active:scale-[0.97]',
    ghost:
      'bg-transparent text-slate-200 hover:bg-white/5 hover:text-white dark:text-slate-200 dark:hover:bg-slate-800',
    outline:
      'border border-indigo-500/60 text-indigo-500 hover:bg-indigo-500/10 dark:border-indigo-400/60 dark:text-indigo-300',
  }

  return <button className={`${base} ${styles[variant]} ${className}`} {...rest} />
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className = '', ...rest } = props
  return (
    <input
      className={`w-full rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2 text-sm outline-none ring-2 ring-transparent transition focus:border-purple-400 focus:ring-purple-300/60 dark:border-slate-700 dark:bg-slate-900/80 dark:focus:border-purple-400 ${className}`}
      {...rest}
    />
  )
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { className = '', ...rest } = props
  return (
    <select
      className={`w-full rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2 text-sm outline-none ring-2 ring-transparent transition focus:border-purple-400 focus:ring-purple-300/60 dark:border-slate-700 dark:bg-slate-900/80 dark:focus:border-purple-400 ${className}`}
      {...rest}
    />
  )
}

export function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-[0_18px_45px_rgba(15,23,42,0.12)] transition hover:-translate-y-[1px] hover:shadow-[0_22px_55px_rgba(15,23,42,0.16)] dark:border-slate-800/80 dark:bg-slate-900/90">
      {children}
    </div>
  )
}

export function EmptyState({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: { to: string; label: string }
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300/70 bg-slate-50/60 p-10 text-center backdrop-blur-sm dark:border-slate-700/70 dark:bg-slate-900/40">
      <div className="bg-gradient-to-r from-indigo-400 via-purple-400 to-fuchsia-400 bg-clip-text text-base font-semibold text-transparent dark:from-indigo-300 dark:via-purple-300 dark:to-fuchsia-300">
        {title}
      </div>
      {subtitle ? <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</div> : null}
      {action ? (
        <div className="mt-4">
          <Link
            className="text-sm font-medium text-indigo-500 underline-offset-4 hover:text-purple-500 hover:underline dark:text-indigo-300 dark:hover:text-purple-300"
            to={action.to}
          >
            {action.label}
          </Link>
        </div>
      ) : null}
    </div>
  )
}

