import { WALLET_OWNERS, WALLET_SCOPES } from '../lib/constants'
import type { WalletScope } from '../types'

type WalletSwitcherProps = {
  value: WalletScope
  onChange: (value: WalletScope) => void
}

export function WalletSwitcher({ value, onChange }: WalletSwitcherProps) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-navy p-1">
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
      <div>
        <p className="mb-1 px-1 text-[11px] font-medium uppercase tracking-wide text-oatmeal">
          Personal wallets
        </p>
        <div className="grid grid-cols-4 gap-1 rounded-2xl border border-line bg-navy p-1">
          {WALLET_OWNERS.map((owner) => {
            const active = owner === value
            return (
              <button
                key={owner}
                type="button"
                onClick={() => onChange(owner)}
                className={`h-10 rounded-xl text-[11px] font-semibold transition ${
                  active ? 'bg-flame text-abyss' : 'text-oatmeal'
                }`}
              >
                {owner}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
