import { Plus } from 'lucide-react'

type ActionBarProps = {
  onExpense: () => void
  onIncome: () => void
}

export function ActionBar({ onExpense, onIncome }: ActionBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-abyss/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md">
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
