import { Plus } from 'lucide-react'

type ActionBarProps = {
  onExpense: () => void
  onIncome: () => void
}

export function ActionBar({ onExpense, onIncome }: ActionBarProps) {
  return (
    <div className="app-action-bar">
      <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onExpense}
          className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-truffle text-sm font-semibold text-palladian"
        >
          <Plus className="h-4 w-4" />
          Expense
        </button>
        <button
          type="button"
          onClick={onIncome}
          className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-mint text-sm font-semibold text-abyss"
        >
          <Plus className="h-4 w-4" />
          Income
        </button>
      </div>
    </div>
  )
}
