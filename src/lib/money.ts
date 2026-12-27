import {
  CASH_LEFT_COLOR,
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
  TRIP_DAYS,
} from './constants'
import { colomboDateKey, displayPerson } from './format'
import type {
  DayScope,
  DonutSegment,
  TripEntry,
  WalletOwner,
  WalletScope,
} from '../types'
import { WALLET_OWNERS } from './constants'

export function isWalletOwner(value: string): value is WalletOwner {
  return (WALLET_OWNERS as readonly string[]).includes(value)
}

export function walletLabel(entry: Pick<TripEntry, 'wallet' | 'wallet_owner'>): string {
  if (entry.wallet === 'trip_fund') return 'Trip Fund'
  return `${entry.wallet_owner ?? 'Personal'} Wallet`
}

export function matchesWallet(entry: TripEntry, scope: WalletScope): boolean {
  if (scope === 'all') return true
  if (scope === 'trip_fund') return entry.wallet === 'trip_fund'
  return entry.wallet === 'wallet' && entry.wallet_owner === scope
}

export function matchesDay(entry: TripEntry, day: DayScope): boolean {
  if (day === 'all') return true
  return colomboDateKey(entry.entry_date) === day
}

export function filterEntries(
  entries: TripEntry[],
  wallet: WalletScope,
  day: DayScope,
): TripEntry[] {
  return entries.filter((entry) => matchesWallet(entry, wallet) && matchesDay(entry, day))
}

export function sumByType(entries: TripEntry[], type: TripEntry['type']): number {
  return entries.reduce((total, entry) => (entry.type === type ? total + entry.amount : total), 0)
}

export function categoryTotals(entries: TripEntry[]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const category of EXPENSE_CATEGORIES) totals[category] = 0
  for (const entry of entries) {
    if (entry.type !== 'expense') continue
    totals[entry.category] = (totals[entry.category] ?? 0) + entry.amount
  }
  return totals
}

export function personIncomeTotals(entries: TripEntry[]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const entry of entries) {
    if (entry.type !== 'income') continue
    const person = displayPerson(entry.person, entry.created_by_email)
    totals[person] = (totals[person] ?? 0) + entry.amount
  }
  return totals
}

export function personExpenseTotals(entries: TripEntry[]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const entry of entries) {
    if (entry.type !== 'expense') continue
    const person = displayPerson(entry.person, entry.created_by_email)
    totals[person] = (totals[person] ?? 0) + entry.amount
  }
  return totals
}

export function buildDonutSegments(entries: TripEntry[]): DonutSegment[] {
  const received = sumByType(entries, 'income')
  const spent = sumByType(entries, 'expense')
  const cashLeft = received - spent
  const totals = categoryTotals(entries)
  const segments: DonutSegment[] = []

  if (cashLeft > 0) {
    segments.push({
      key: 'cash',
      label: 'Cash Left',
      value: cashLeft,
      color: CASH_LEFT_COLOR,
    })
  }

  for (const category of EXPENSE_CATEGORIES) {
    const value = totals[category] ?? 0
    if (value <= 0) continue
    segments.push({
      key: category,
      label: category,
      value,
      color: CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Other,
    })
  }

  return segments
}

export function tripDayKeys(entries: TripEntry[]): string[] {
  const keys = new Set<string>(TRIP_DAYS)
  const today = colomboDateKey(new Date())
  if (today >= TRIP_DAYS[0]) keys.add(today)
  for (const entry of entries) keys.add(colomboDateKey(entry.entry_date))

  const sorted = [...keys].sort()
  const start = sorted[0] ?? TRIP_DAYS[0]
  const end = sorted[sorted.length - 1] ?? start
  const days: string[] = []
  let cursor = start
  while (cursor <= end) {
    days.push(cursor)
    const next = new Date(`${cursor}T12:00:00+05:30`)
    next.setUTCDate(next.getUTCDate() + 1)
    cursor = colomboDateKey(next)
    if (days.length > 60) break
  }
  return days
}

export function walletScopeLabel(scope: WalletScope): string {
  if (scope === 'trip_fund') return 'Trip Fund'
  if (scope === 'all') return 'All wallets'
  return `${scope} Wallet`
}
