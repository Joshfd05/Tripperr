import { formatLkr } from '../lib/format'
import { buildDonutSegments, sumByType } from '../lib/money'
import type { CenterMode, TripEntry } from '../types'
import { BudgetBar } from './BudgetBar'
import { DonutRing } from './DonutRing'

type HomeChartCardProps = {
  scopedEntries: TripEntry[]
  budgetEntries: TripEntry[]
  budget: number
  centerMode: CenterMode
  onToggleCenter: () => void
  onSaveBudget: (value: number) => Promise<void>
}

export function HomeChartCard({
  scopedEntries,
  budgetEntries,
  budget,
  centerMode,
  onToggleCenter,
  onSaveBudget,
}: HomeChartCardProps) {
  const received = sumByType(scopedEntries, 'income')
  const spent = sumByType(scopedEntries, 'expense')
  const cashLeft = received - spent
  const segments = buildDonutSegments(scopedEntries)
  const budgetSpent = sumByType(budgetEntries, 'expense')
  const budgetReceived = sumByType(budgetEntries, 'income')

  const legend = [
    ...(cashLeft > 0 || received > 0
      ? [{ key: 'cash', label: 'Cash Left', value: cashLeft, color: '#8FCB9B' }]
      : []),
    ...segments.filter((segment) => segment.key !== 'cash'),
  ]

  return (
    <section className="rounded-3xl border border-line bg-navy p-4 shadow-lg shadow-black/20">
      <DonutRing
        segments={segments}
        cashLeft={cashLeft}
        totalSpent={spent}
        centerMode={centerMode}
        onToggleCenter={onToggleCenter}
      />

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {legend.length === 0 ? (
          <p className="col-span-2 text-center text-sm text-oatmeal">No money movement in this view yet.</p>
        ) : (
          legend.map((item) => (
            <div key={item.key} className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.color }} />
              <span className="min-w-0 flex-1 truncate text-oatmeal">{item.label}</span>
              <span className="font-medium text-palladian">{formatLkr(item.value)}</span>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-abyss/70 px-3 py-2 text-xs">
        <div>
          <p className="text-oatmeal">Total Received</p>
          <p className="font-semibold text-flame">{formatLkr(received)}</p>
        </div>
        <div className="text-right">
          <p className="text-oatmeal">Total Spent</p>
          <p className="font-semibold text-palladian">{formatLkr(spent)}</p>
        </div>
      </div>

      <BudgetBar
        spent={budgetSpent}
        received={budgetReceived}
        budget={budget}
        onSave={onSaveBudget}
      />
    </section>
  )
}
