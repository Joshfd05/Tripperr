export const APP_NAME = 'Tripperr'
export const TRIP_START_LABEL = 'Dec 27, 2026'
export const TRIP_DAYS = ['2026-12-27', '2026-12-28', '2026-12-29'] as const
export const TRIP_TIMEZONE = 'Asia/Colombo'
export const DEFAULT_BUDGET = 70000
export const BUDGET_KEY = 'estimated_budget'

export const FAMILY_MEMBERS = [
  { email: 'fernandojoshua102@gmail.com', name: 'Ayya' },
  { email: 'jethrof936@gmail.com', name: 'Mallla' },
  { email: 'chandifernando@gmail.com', name: 'Amma' },
  { email: 'ajithfkumara@gmail.com', name: 'Appachchi' },
] as const

export const ALLOWED_EMAILS = FAMILY_MEMBERS.map((member) => member.email)

export const PEOPLE = ['Ayya', 'Mallla', 'Amma', 'Appachchi', 'Shared'] as const
export const WALLET_OWNERS = ['Ayya', 'Mallla', 'Amma', 'Appachchi'] as const

export const EXPENSE_CATEGORIES = [
  'Transport',
  'Food',
  'Stay',
  'Tickets',
  'Shopping',
  'Fuel',
  'Other',
] as const

export const INCOME_CATEGORIES = [
  'Contribution',
  'Savings',
  'Refund',
  'Personal Cash',
  'Other',
] as const

export const CATEGORY_COLORS: Record<string, string> = {
  Transport: '#FFB162',
  Food: '#A35139',
  Stay: '#C9C1B1',
  Tickets: '#EEE9DF',
  Shopping: '#7BA7C9',
  Fuel: '#E08A4F',
  Other: '#8B9AAB',
}

export const CASH_LEFT_COLOR = '#8FCB9B'

export const WALLET_SCOPES = [
  { id: 'trip_fund', label: 'Trip Fund' },
  { id: 'all', label: 'All' },
] as const
