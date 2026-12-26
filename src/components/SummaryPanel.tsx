import { useState } from 'react'
import { CATEGORY_COLORS, PEOPLE } from '../lib/constants'
import { formatLkr } from '../lib/format'
import { categoryTotals, personExpenseTotals, personIncomeTotals } from '../lib/money'
import type { TripEntry } from '../types'

type SummaryPanelProps = {
  entries: TripEntry[]
}

export function SummaryPanel({ entries }: SummaryPanelProps) {
  const [tab, setTab] = useState<'people' | 'categories'>('people')
  const income = personIncomeTotals(entries)
  const spent = personExpenseTotals(entries)
  const categories = categoryTotals(entries)
  const people = [...new Set([...PEOPLE, ...Object.keys(income), ...Object.keys(spent)])]

  return (
    <section className="mt-5 rounded-3xl border border-line bg-navy p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-palladian">Summary</h2>
        <div className="flex gap-1 rounded-full border border-line bg-abyss p-1">
          <button
            type="button"
            onClick={() => setTab('people')}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              tab === 'people' ? 'bg-flame text-abyss' : 'text-oatmeal'
            }`}
          >
            People
          </button>
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              tab === 'categories' ? 'bg-flame text-abyss' : 'text-oatmeal'
            }`}
          >
            Categories
          </button>
        </div>
      </div>

      {tab === 'people' ? (
        <div className="space-y-2">
          {people.map((person) => (
            <div key={person} className="flex items-center justify-between rounded-2xl bg-abyss/70 px-3 py-2">
              <span className="text-sm text-palladian">{person}</span>
              <span className="text-right text-xs">
                <span className="block text-mint">In {formatLkr(income[person] ?? 0)}</span>
                <span className="block text-oatmeal">Out {formatLkr(spent[person] ?? 0)}</span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {Object.entries(categories).map(([category, amount]) => (
            <div key={category} className="flex items-center gap-2 rounded-2xl bg-abyss/70 px-3 py-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Other }}
              />
              <span className="flex-1 text-sm text-palladian">{category}</span>
              <span className="text-sm font-medium text-oatmeal">{formatLkr(amount)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
