import { Search } from 'lucide-react'
import { CATEGORY_COLORS } from '../lib/constants'
import {
  colomboDateKey,
  displayPerson,
  familyName,
  formatDayHeading,
  formatLkr,
  formatTime,
} from '../lib/format'
import { walletLabel } from '../lib/money'
import type { LedgerFilter, TripEntry } from '../types'

type LedgerProps = {
  entries: TripEntry[]
  filter: LedgerFilter
  query: string
  onFilter: (filter: LedgerFilter) => void
  onQuery: (query: string) => void
  onSelect: (entry: TripEntry) => void
}

export function Ledger({ entries, filter, query, onFilter, onQuery, onSelect }: LedgerProps) {
  const normalized = query.trim().toLowerCase()
  const visible = entries.filter((entry) => {
    if (filter !== 'all' && entry.type !== filter) return false
    if (!normalized) return true
    return [
      entry.title,
      entry.category,
      displayPerson(entry.person, entry.created_by_email),
      familyName(entry.created_by_email),
      walletLabel(entry),
      entry.note ?? '',
      String(entry.amount),
    ]
      .join(' ')
      .toLowerCase()
      .includes(normalized)
  })

  const groups = new Map<string, TripEntry[]>()
  for (const entry of visible) {
    const key = colomboDateKey(entry.entry_date)
    const list = groups.get(key) ?? []
    list.push(entry)
    groups.set(key, list)
  }
  const days = [...groups.keys()].sort((a, b) => (a < b ? 1 : -1))

  return (
    <section className="mt-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-palladian">Ledger</h2>
        <div className="flex gap-1 rounded-full border border-line bg-navy p-1">
          {(['all', 'expense', 'income'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onFilter(item)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                filter === item ? 'bg-flame text-abyss' : 'text-oatmeal'
              }`}
            >
              {item === 'all' ? 'All' : item === 'expense' ? 'Expenses' : 'Incomes'}
            </button>
          ))}
        </div>
      </div>

      <label className="mb-3 flex h-11 items-center gap-2 rounded-2xl border border-line bg-navy px-3">
        <Search className="h-4 w-4 text-oatmeal" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search title, person, who added"
          className="w-full bg-transparent text-sm text-palladian outline-none placeholder:text-oatmeal/50"
        />
      </label>

      {days.length === 0 ? (
        <div className="rounded-3xl border border-line bg-navy px-4 py-8 text-center text-sm text-oatmeal">
          No entries yet. Add the first income or expense from the buttons below.
        </div>
      ) : (
        <div className="space-y-4">
          {days.map((day) => {
            const items = groups.get(day) ?? []
            const income = items
              .filter((entry) => entry.type === 'income')
              .reduce((sum, entry) => sum + entry.amount, 0)
            const expense = items
              .filter((entry) => entry.type === 'expense')
              .reduce((sum, entry) => sum + entry.amount, 0)
            return (
              <div key={day} className="overflow-hidden rounded-3xl border border-line bg-navy">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="text-sm font-semibold text-palladian">{formatDayHeading(day)}</p>
                  <p className="text-[11px] text-oatmeal">
                    +{formatLkr(income)} · -{formatLkr(expense)}
                  </p>
                </div>
                <ul>
                  {items.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(entry)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left"
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            background:
                              entry.type === 'income'
                                ? '#8FCB9B'
                                : (CATEGORY_COLORS[entry.category] ?? CATEGORY_COLORS.Other),
                          }}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-palladian">
                            {entry.title}
                          </span>
                          <span className="block truncate text-xs text-oatmeal">
                            {entry.category} · {displayPerson(entry.person, entry.created_by_email)} ·{' '}
                            {walletLabel(entry)} · Added by{' '}
                            {familyName(entry.created_by_email)} · {formatTime(entry.entry_date)}
                          </span>
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            entry.type === 'income' ? 'text-mint' : 'text-flame'
                          }`}
                        >
                          {entry.type === 'income' ? '+' : '-'}
                          {formatLkr(entry.amount)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
