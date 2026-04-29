import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAmount(amount: number | null): string {
  if (amount === null || amount === undefined) return '—'
  if (amount >= 100000000) return `₩${(amount / 100000000).toFixed(1)}억`
  if (amount >= 10000) return `₩${Math.round(amount / 10000).toLocaleString()}만`
  return `₩${amount.toLocaleString()}`
}

export function getDDayInfo(deadline: string): {
  label: string
  variant: 'red' | 'yellow' | 'gray' | 'green'
  value: number
} {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(deadline)
  d.setHours(0, 0, 0, 0)
  const diff = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (diff < 0) return { label: `D+${Math.abs(diff)}`, variant: 'red', value: diff }
  if (diff === 0) return { label: 'D-Day', variant: 'red', value: 0 }
  if (diff <= 3) return { label: `D-${diff}`, variant: 'red', value: diff }
  if (diff <= 10) return { label: `D-${diff}`, variant: 'yellow', value: diff }
  return { label: `D-${diff}`, variant: 'gray', value: diff }
}
