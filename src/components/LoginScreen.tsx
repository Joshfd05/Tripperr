import { useState } from 'react'
import { APP_NAME, TRIP_START_LABEL } from '../lib/constants'

type LoginScreenProps = {
  configured: boolean
  error: string | null
  onGoogleSignIn: () => Promise<boolean>
}

export function LoginScreen({ configured, error, onGoogleSignIn }: LoginScreenProps) {
  const [googleSubmitting, setGoogleSubmitting] = useState(false)

  async function handleGoogle() {
    setGoogleSubmitting(true)
    const started = await onGoogleSignIn()
    if (!started) setGoogleSubmitting(false)
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink px-4 py-10 pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-20 h-[max(12px,env(safe-area-inset-top))] bg-ink"
      />
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <img
            src="/logo.png"
            alt="Tripperr"
            className="mx-auto mb-4 h-24 w-24 rounded-[1.75rem] object-cover shadow-lg shadow-black/30"
          />
          <h1 className="text-3xl font-semibold tracking-tight text-palladian">{APP_NAME}</h1>
          <p className="mt-2 text-sm text-oatmeal">Family trip · {TRIP_START_LABEL} · LKR</p>
        </div>

        <div className="rounded-3xl border border-line bg-navy p-5 shadow-xl shadow-black/20">
          {!configured ? (
            <p className="mb-4 rounded-2xl border border-flame/30 bg-flame/10 px-3 py-2 text-sm text-flame">
              Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env, then restart the app.
            </p>
          ) : (
            <p className="mb-4 text-sm text-oatmeal">
              Sign in with one of the four family Google accounts.
            </p>
          )}

          {error ? (
            <p className="mb-4 rounded-2xl border border-truffle/40 bg-truffle/15 px-3 py-2 text-sm text-palladian">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={() => void handleGoogle()}
            disabled={googleSubmitting || !configured}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-palladian text-base font-semibold text-abyss transition enabled:active:scale-[0.99] disabled:opacity-50"
          >
            {googleSubmitting ? 'Opening Google…' : 'Continue with Google'}
          </button>
        </div>
      </div>
    </div>
  )
}
