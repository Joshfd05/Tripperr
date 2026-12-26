import { formatLkr } from '../lib/format'
import type { CenterMode, DonutSegment } from '../types'

type DonutRingProps = {
  segments: DonutSegment[]
  cashLeft: number
  totalSpent: number
  centerMode: CenterMode
  onToggleCenter: () => void
}

export function DonutRing({
  segments,
  cashLeft,
  totalSpent,
  centerMode,
  onToggleCenter,
}: DonutRingProps) {
  const size = 248
  const stroke = 26
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const gap = 12
  const cap = stroke
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  const centerValue = centerMode === 'cash' ? cashLeft : totalSpent
  const centerLabel = formatLkr(centerValue)
  const usable =
    segments.length > 1 ? Math.max(circumference - segments.length * (gap + cap), 0) : circumference
  const lengths = segments.map((segment) =>
    total <= 0 ? 0 : segments.length > 1 ? (segment.value / total) * usable : circumference,
  )

  return (
    <div className="relative mx-auto h-[248px] w-[248px]">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#243444"
          strokeWidth={stroke}
        />
        {total > 0
          ? segments.map((segment, index) => {
              const length = lengths[index] ?? 0
              const offset = lengths
                .slice(0, index)
                .reduce((sum, value) => sum + value + (segments.length > 1 ? gap + cap : 0), 0)
              return (
                <circle
                  key={segment.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                />
              )
            })
          : null}
      </svg>
      <button
        type="button"
        onClick={onToggleCenter}
        className="absolute inset-0 m-auto flex h-36 w-36 flex-col items-center justify-center rounded-full"
      >
        <span
          className={`font-bold tracking-tight text-palladian ${
            centerLabel.length > 11 ? 'text-2xl' : 'text-3xl'
          }`}
        >
          {centerLabel}
        </span>
        <span className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-oatmeal">
          {centerMode === 'cash' ? 'Cash Left' : 'Total Spent'}
        </span>
      </button>
    </div>
  )
}
