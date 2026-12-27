export type EntryType = 'income' | 'expense'
export type Wallet = 'trip_fund' | 'wallet'
export type WalletOwner = 'Ayya' | 'Mallla' | 'Amma' | 'Appachchi'
export type WalletScope = 'trip_fund' | 'all' | WalletOwner
export type DayScope = 'all' | string
export type LedgerFilter = 'all' | 'expense' | 'income'
export type CenterMode = 'cash' | 'spent'

export type TripEntry = {
  id: string
  type: EntryType
  wallet: Wallet
  wallet_owner: WalletOwner | null
  title: string
  amount: number
  category: string
  person: string
  note: string | null
  created_by_email: string
  entry_date: string
  created_at: string
}

export type TripEntryInput = {
  type: EntryType
  wallet: Wallet
  wallet_owner: WalletOwner | null
  title: string
  amount: number
  category: string
  person: string
  note: string | null
  entry_date: string
}

export type TripSetting = {
  key: string
  value: number
  updated_at: string
}

export type DonutSegment = {
  key: string
  label: string
  value: number
  color: string
}
