import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { formatLkr, parseAmount } from '../lib/format'

type BudgetBarProps = {
  spent: number
  received: number
  budget: number
  onSave: (value: number) => Promise<void>
}

export function BudgetBar({ spent, received, budget, onSave }: BudgetBarProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(String(budget))
  const [saving, setSaving] = useState(false)
  const pct = budget > 0 ? (spent / budget) * 100 : 0
  const left = budget - spent
  const width = Math.min(Math.max(pct, 0), 100)
  const tone = pct > 99 ? 'bg-truffle' : pct >= 75 ? 'bg-flame' : 'bg-mint'
  const fundedPct = budget > 0 ? Math.min((received / budget) * 100, 100) : 0

  async function save() {
    const value = parseAmount(draft)
    if (value == null) return
    setSaving(true)
    try {
      await onSave(value)
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-5 rounded-2xl border border-line bg-abyss/60 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-oatmeal">Estimated budget</p>
        {editing ? (
          <div className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              inputMode="decimal"
              className="h-8 w-28 rounded-lg border border-line bg-navy px-2 text-right text-xs text-palladian outline-none"
            />
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving}
              className="h-8 rounded-lg bg-flame px-2 text-xs font-semibold text-abyss"
            >
              Save
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraft(String(budget))
              setEditing(true)
            }}
            className="inline-flex items-center gap-1 text-xs text-oatmeal"
          >
            {formatLkr(budget)}
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-navy">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${width}%` }} />
      </div>
      <div className="mt-2 space-y-1 text-xs">
        <p className="text-palladian">
          Spent: {formatLkr(spent)} / {formatLkr(budget)} ({pct.toFixed(0)}%)
        </p>
        <p className={left < 0 ? 'text-truffle' : 'text-oatmeal'}>
          Budget Left: {formatLkr(left)}
        </p>
      </div>
      <div className="mt-2 inline-flex rounded-full border border-line bg-navy px-2.5 py-1 text-[11px] text-oatmeal">
        Funded: {formatLkr(received)} / {formatLkr(budget)} ({fundedPct.toFixed(0)}%)
      </div>
    </div>
  )
}
