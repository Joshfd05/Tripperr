import { FAMILY_MEMBERS, TRIP_TIMEZONE } from './constants'

const lkrFull = new Intl.NumberFormat('en-LK', {
  maximumFractionDigits: 0,
})

const lkrPrecise = new Intl.NumberFormat('en-LK', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatLkr(amount: number, compact = false): string {
  if (compact) return `Rs. ${formatCompact(amount)}`
  const abs = Math.abs(amount)
  const formatted = Number.isInteger(amount) ? lkrFull.format(abs) : lkrPrecise.format(abs)
  return `${amount < 0 ? '-' : ''}Rs. ${formatted}`
}

export function formatCompact(amount: number): string {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  if (abs >= 1_000_000) {
    const millions = abs / 1_000_000
    const digits = abs >= 10_000_000 || Number.isInteger(millions) ? 0 : 1
    return `${sign}${millions.toFixed(digits)}M`
  }
  if (abs >= 1000) {
    const thousands = abs / 1000
    const digits = Number.isInteger(thousands) ? 0 : 1
    return `${sign}${thousands.toFixed(digits)}K`
  }
  return `${sign}${lkrFull.format(abs)}`
}

export function colomboDateKey(iso: string | Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TRIP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(typeof iso === 'string' ? new Date(iso) : iso)
}

export function formatDayHeading(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00+05:30`)
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TRIP_TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatDayChip(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00+05:30`)
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TRIP_TIMEZONE,
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('en-LK', {
    timeZone: TRIP_TIMEZONE,
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatStamp(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TRIP_TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso)
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TRIP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '00'

  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`
}

export function fromDatetimeLocalValue(value: string): string {
  return new Date(`${value}:00+05:30`).toISOString()
}

export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim()
  if (!cleaned) return null
  const value = Number(cleaned)
  if (!Number.isFinite(value) || value <= 0) return null
  return Math.round(value * 100) / 100
}

export function normalizeEmail(email: string | undefined | null): string {
  return (email ?? '').trim().toLowerCase()
}

export function familyName(email: string | undefined | null): string {
  const normalized = normalizeEmail(email)
  return FAMILY_MEMBERS.find((member) => member.email === normalized)?.name ?? (email?.trim() || 'Unknown')
}

export function displayPerson(person: string, createdByEmail?: string | null): string {
  if (person === 'Me') return familyName(createdByEmail)
  if (person === 'Brother') return 'Mallla'
  if (person === 'Mom') return 'Amma'
  if (person === 'Dad') return 'Appachchi'
  return person
}
