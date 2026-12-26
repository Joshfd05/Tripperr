import { useEffect, useMemo, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { ALLOWED_EMAILS } from '../lib/constants'
import { normalizeEmail } from '../lib/format'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

function isAllowed(email: string | undefined | null): boolean {
  const normalized = normalizeEmail(email)
  return ALLOWED_EMAILS.some((allowed) => allowed === normalized)
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true

    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const query = new URLSearchParams(window.location.search)
    const oauthError =
      hash.get('error_description') ??
      hash.get('error') ??
      query.get('error_description') ??
      query.get('error')
    if (oauthError) {
      setError(oauthError.replace(/\+/g, ' '))
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      const next = data.session
      if (next?.user && !isAllowed(next.user.email)) {
        void supabase?.auth.signOut()
        setSession(null)
        setError('This account is not part of the Galle trip.')
      } else {
        setSession(next)
      }
      setLoading(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (next?.user && !isAllowed(next.user.email)) {
        void supabase?.auth.signOut()
        setSession(null)
        setError('This account is not part of the Galle trip.')
        return
      }
      setSession(next)
      if (next) setError(null)
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const user: User | null = session?.user ?? null
  const allowed = useMemo(() => isAllowed(user?.email), [user?.email])

  async function signInWithGoogle() {
    if (!supabase) {
      setError('Supabase is not configured.')
      return false
    }
    setError(null)
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account',
        },
      },
    })
    if (oauthError) {
      setError(oauthError.message)
      return false
    }
    return true
  }

  async function signOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    setSession(null)
  }

  return {
    configured: isSupabaseConfigured,
    loading,
    session,
    user,
    allowed,
    error,
    signInWithGoogle,
    signOut,
    setError,
  }
}
