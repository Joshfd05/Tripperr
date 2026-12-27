import { useCallback, useEffect, useState } from 'react'
import { BUDGET_KEY, DEFAULT_BUDGET } from '../lib/constants'
import { supabase } from '../lib/supabase'
import type { TripEntry, TripEntryInput } from '../types'

function toAmount(value: unknown): number {
  const amount = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(amount) ? amount : 0
}

function mapEntry(row: Record<string, unknown>): TripEntry {
  return {
    id: String(row.id),
    type: row.type === 'income' ? 'income' : 'expense',
    wallet: row.wallet === 'wallet' || row.wallet === 'purse' ? 'wallet' : 'trip_fund',
    wallet_owner:
      row.wallet === 'wallet' || row.wallet === 'purse'
        ? ((row.wallet_owner as TripEntry['wallet_owner']) ?? null)
        : null,
    title: String(row.title ?? ''),
    amount: toAmount(row.amount),
    category: String(row.category ?? 'Other'),
    person: String(row.person ?? 'Shared'),
    note: row.note == null || row.note === '' ? null : String(row.note),
    created_by_email: String(row.created_by_email ?? ''),
    entry_date: String(row.entry_date ?? row.created_at ?? new Date().toISOString()),
    created_at: String(row.created_at ?? new Date().toISOString()),
  }
}

export function useTripData(enabled: boolean, email: string | null) {
  const [entries, setEntries] = useState<TripEntry[]>([])
  const [budget, setBudget] = useState(DEFAULT_BUDGET)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!supabase || !enabled) return
    const [entriesResult, settingsResult] = await Promise.all([
      supabase.from('trip_entries').select('*').order('entry_date', { ascending: false }),
      supabase.from('trip_settings').select('*').eq('key', BUDGET_KEY).maybeSingle(),
    ])

    if (entriesResult.error) {
      setError(entriesResult.error.message)
    } else {
      setEntries((entriesResult.data ?? []).map((row) => mapEntry(row as Record<string, unknown>)))
      setError(null)
    }

    if (!settingsResult.error && settingsResult.data) {
      setBudget(toAmount(settingsResult.data.value) || DEFAULT_BUDGET)
    }
    setLoading(false)
  }, [enabled])

  useEffect(() => {
    if (!enabled) {
      setEntries([])
      setLoading(false)
      return
    }
    setLoading(true)
    void refresh()
  }, [enabled, refresh])

  useEffect(() => {
    if (!supabase || !enabled) return

    const channel = supabase
      .channel('galle-trip-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trip_entries' },
        () => {
          void refresh()
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trip_settings' },
        () => {
          void refresh()
        },
      )
      .subscribe()

    return () => {
      void supabase?.removeChannel(channel)
    }
  }, [enabled, refresh])

  async function createEntry(input: TripEntryInput) {
    if (!supabase || !email) throw new Error('Not signed in')
    const optimistic: TripEntry = {
      id: `temp-${crypto.randomUUID()}`,
      ...input,
      created_by_email: email,
      created_at: new Date().toISOString(),
    }
    setEntries((prev) => [optimistic, ...prev])
    const { data, error: insertError } = await supabase
      .from('trip_entries')
      .insert({
        ...input,
        created_by_email: email,
      })
      .select('*')
      .single()

    if (insertError) {
      setEntries((prev) => prev.filter((entry) => entry.id !== optimistic.id))
      throw insertError
    }

    const saved = mapEntry(data as Record<string, unknown>)
    setEntries((prev) => prev.map((entry) => (entry.id === optimistic.id ? saved : entry)))
  }

  async function updateEntry(id: string, input: TripEntryInput) {
    if (!supabase) throw new Error('Supabase is not configured')
    const previous = entries
    setEntries((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, ...input } : entry)),
    )
    const { error: updateError } = await supabase.from('trip_entries').update(input).eq('id', id)
    if (updateError) {
      setEntries(previous)
      throw updateError
    }
  }

  async function deleteEntry(id: string) {
    if (!supabase) throw new Error('Supabase is not configured')
    const previous = entries
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
    const { error: deleteError } = await supabase.from('trip_entries').delete().eq('id', id)
    if (deleteError) {
      setEntries(previous)
      throw deleteError
    }
  }

  async function updateBudget(value: number) {
    if (!supabase) throw new Error('Supabase is not configured')
    const previous = budget
    setBudget(value)
    const { error: upsertError } = await supabase.from('trip_settings').upsert({
      key: BUDGET_KEY,
      value,
      updated_at: new Date().toISOString(),
    })
    if (upsertError) {
      setBudget(previous)
      throw upsertError
    }
  }

  return {
    entries,
    budget,
    loading,
    error,
    refresh,
    createEntry,
    updateEntry,
    deleteEntry,
    updateBudget,
  }
}
