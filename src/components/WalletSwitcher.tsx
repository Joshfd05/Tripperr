import { WALLET_SCOPES } from '../lib/constants'
import type { WalletScope } from '../types'

type WalletSwitcherProps = {
  value: WalletScope
  onChange: (value: WalletScope) => void
}

export function WalletSwitcher({ value, onChange }: WalletSwitcherProps) {
  return (
    <div className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-navy p-1">
      {WALLET_SCOPES.map((scope) => {
        const active = scope.id === value
        return (
          <button
            key={scope.id}
            type="button"
            onClick={() => onChange(scope.id)}
            className={`h-10 rounded-xl text-xs font-semibold transition ${
              active ? 'bg-flame text-abyss' : 'text-oatmeal'
            }`}
          >
            {scope.label}
          </button>
        )
      })}
    </div>
  )
}
