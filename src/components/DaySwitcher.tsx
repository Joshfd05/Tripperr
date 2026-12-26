import { useEffect, useRef } from 'react'
import { formatDayChip } from '../lib/format'
import type { DayScope } from '../types'

type DaySwitcherProps = {
  days: string[]
  value: DayScope
  onChange: (value: DayScope) => void
}

export function DaySwitcher({ days, value, onChange }: DaySwitcherProps) {
  const activeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [value])

  const items: { id: DayScope; label: string }[] = [
    { id: 'all', label: 'All Trip' },
    ...days.map((day) => ({ id: day, label: formatDayChip(day) })),
  ]

  return (
    <div className="no-scrollbar -mx-4 flex justify-center gap-5 overflow-x-auto px-4 py-2">
      {items.map((item) => {
        const active = item.id === value
        return (
          <button
            key={item.id}
            ref={active ? activeRef : undefined}
            type="button"
            onClick={() => onChange(item.id)}
            className={`shrink-0 text-sm transition ${
              active ? 'font-bold text-palladian' : 'font-medium text-oatmeal/45'
            }`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
