import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Trash2, X } from 'lucide-react'
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PEOPLE,
  WALLET_OWNERS,
} from '../lib/constants'
import {
  displayPerson,
  familyName,
  fromDatetimeLocalValue,
  parseAmount,
  toDatetimeLocalValue,
} from '../lib/format'
import { isWalletOwner } from '../lib/money'
import type { EntryType, TripEntry, TripEntryInput, Wallet, WalletOwner, WalletScope } from '../types'

type EntrySheetProps = {
  open: boolean
  type: EntryType
  entry: TripEntry | null
  currentEmail: string
  walletScope: WalletScope
  onClose: () => void
  onSave: (input: TripEntryInput) => Promise<void>
  onDelete?: (id: string) => Promise<void>
}

function defaultOwner(scope: WalletScope, currentEmail: string): WalletOwner {
  if (isWalletOwner(scope)) return scope
  const name = familyName(currentEmail)
  return isWalletOwner(name) ? name : 'Ayya'
}

const emptyForm = (type: EntryType, currentEmail: string, walletScope: WalletScope): TripEntryInput => {
  const owner = isWalletOwner(walletScope) ? walletScope : null
  return {
    type,
    wallet: owner ? 'wallet' : 'trip_fund',
    wallet_owner: owner,
    title: '',
    amount: 0,
    category: type === 'expense' ? 'Food' : 'Contribution',
    person: owner ?? familyName(currentEmail),
    note: null,
    entry_date: new Date().toISOString(),
  }
}

export function EntrySheet({
  open,
  type,
  entry,
  currentEmail,
  walletScope,
  onClose,
  onSave,
  onDelete,
}: EntrySheetProps) {
  const [amount, setAmount] = useState('')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(emptyForm(type, currentEmail, walletScope).category)
  const [person, setPerson] = useState(familyName(currentEmail))
  const [wallet, setWallet] = useState<Wallet>('trip_fund')
  const [walletOwner, setWalletOwner] = useState<WalletOwner>(defaultOwner(walletScope, currentEmail))
  const [when, setWhen] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const [headerHeight, setHeaderHeight] = useState(0)

  const activeType = entry?.type ?? type
  const categories = activeType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const body = document.body
    const scrollY = window.scrollY
    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
    }
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.width = '100%'
    return () => {
      html.style.overflow = previous.htmlOverflow
      body.style.overflow = previous.bodyOverflow
      body.style.position = previous.bodyPosition
      body.style.top = previous.bodyTop
      body.style.width = previous.bodyWidth
      window.scrollTo(0, scrollY)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    if (entry) {
      setAmount(String(entry.amount))
      setTitle(entry.title)
      setCategory(entry.category)
      setPerson(displayPerson(entry.person, entry.created_by_email))
      setWallet(entry.wallet)
      setWalletOwner(entry.wallet_owner ?? defaultOwner(walletScope, currentEmail))
      setWhen(toDatetimeLocalValue(entry.entry_date))
      setNote(entry.note ?? '')
    } else {
      const next = emptyForm(type, currentEmail, walletScope)
      setAmount('')
      setTitle('')
      setCategory(next.category)
      setPerson(next.person)
      setWallet(next.wallet)
      setWalletOwner(next.wallet_owner ?? defaultOwner(walletScope, currentEmail))
      setWhen(toDatetimeLocalValue(next.entry_date))
      setNote('')
    }
    setConfirmDelete(false)
    setError(null)
  }, [open, entry, type, currentEmail, walletScope])

  useLayoutEffect(() => {
    if (!open) return
    const node = headerRef.current
    if (!node) return

    const update = () => setHeaderHeight(node.getBoundingClientRect().height)
    update()

    const observer = new ResizeObserver(update)
    observer.observe(node)
    window.addEventListener('resize', update)
    window.visualViewport?.addEventListener('resize', update)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }, [open])

  if (!open) return null

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsed = parseAmount(amount)
    if (parsed == null) {
      setError('Enter an amount greater than zero.')
      return
    }
    if (!title.trim()) {
      setError('Add a short title.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSave({
        type: activeType,
        wallet,
        wallet_owner: wallet === 'wallet' ? walletOwner : null,
        title: title.trim(),
        amount: parsed,
        category,
        person,
        note: note.trim() ? note.trim() : null,
        entry_date: fromDatetimeLocalValue(when),
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this entry.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!entry || !onDelete) return
    setSaving(true)
    try {
      await onDelete(entry.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete this entry.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex h-full w-full max-w-full items-stretch justify-center overflow-hidden bg-black/60 sm:items-center sm:p-4">
      <button type="button" className="absolute inset-0" aria-label="Close" onClick={onClose} />
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="relative z-10 flex h-full max-h-full min-h-0 w-full min-w-0 max-w-lg flex-col overflow-visible bg-navy sm:h-auto sm:max-h-[min(92dvh,100%)] sm:overflow-hidden sm:rounded-3xl sm:border sm:border-line"
      >
        <div ref={headerRef} className="sheet-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-palladian">
            {entry ? 'Edit entry' : activeType === 'expense' ? 'Add expense' : 'Add income'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abyss text-oatmeal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div aria-hidden="true" className="sheet-header-spacer" style={{ height: headerHeight }} />

        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-3">

        <label className="mb-3 block">
          <span className="mb-1.5 block text-xs uppercase tracking-wide text-oatmeal">Amount (LKR)</span>
          <input
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            inputMode="decimal"
            required
            placeholder="0"
            className="h-14 w-full min-w-0 max-w-full rounded-2xl border border-line bg-abyss px-4 text-2xl font-semibold text-palladian outline-none"
          />
        </label>

        <label className="mb-3 block">
          <span className="mb-1.5 block text-xs uppercase tracking-wide text-oatmeal">Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            placeholder={activeType === 'expense' ? 'Uber, Lunch…' : 'Appachchi gave more'}
            className="h-12 w-full min-w-0 max-w-full rounded-2xl border border-line bg-abyss px-4 text-base text-palladian outline-none"
          />
        </label>

        <ChipGroup label="Category">
          {categories.map((item) => (
            <Chip key={item} active={category === item} onClick={() => setCategory(item)}>
              {item}
            </Chip>
          ))}
        </ChipGroup>

        {entry ? (
          <p className="mb-3 rounded-2xl border border-line bg-abyss px-3 py-2 text-sm text-oatmeal">
            Added by {familyName(entry.created_by_email)}
          </p>
        ) : (
          <p className="mb-3 rounded-2xl border border-line bg-abyss px-3 py-2 text-sm text-oatmeal">
            Adding as {familyName(currentEmail)}
          </p>
        )}

        <ChipGroup label="Person">
          {PEOPLE.map((item) => (
            <Chip key={item} active={person === item} onClick={() => setPerson(item)}>
              {item}
            </Chip>
          ))}
        </ChipGroup>

        <ChipGroup label="Wallet">
          <Chip
            active={wallet === 'trip_fund'}
            onClick={() => {
              setWallet('trip_fund')
            }}
          >
            Trip Fund
          </Chip>
          {WALLET_OWNERS.map((owner) => (
            <Chip
              key={owner}
              active={wallet === 'wallet' && walletOwner === owner}
              onClick={() => {
                setWallet('wallet')
                setWalletOwner(owner)
                setPerson(owner)
              }}
            >
              {owner} Wallet
            </Chip>
          ))}
        </ChipGroup>

        <label className="mb-3 block">
          <span className="mb-1.5 block text-xs uppercase tracking-wide text-oatmeal">Date & time</span>
          <input
            type="datetime-local"
            value={when}
            onChange={(event) => setWhen(event.target.value)}
            className="box-border h-12 w-full min-w-0 max-w-full rounded-2xl border border-line bg-abyss px-3 text-base text-palladian outline-none"
          />
        </label>

        <label className="mb-4 block">
          <span className="mb-1.5 block text-xs uppercase tracking-wide text-oatmeal">Note (optional)</span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            className="w-full min-w-0 max-w-full rounded-2xl border border-line bg-abyss px-4 py-3 text-base text-palladian outline-none"
          />
        </label>
        </div>

        <div className="shrink-0 border-t border-line px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {error ? <p className="mb-3 text-sm text-flame">{error}</p> : null}

          <button
            type="submit"
            disabled={saving}
            className={`flex h-12 w-full items-center justify-center rounded-2xl text-sm font-semibold ${
              activeType === 'expense' ? 'bg-truffle text-palladian' : 'bg-mint text-abyss'
            }`}
          >
            {saving ? 'Saving…' : entry ? 'Save changes' : 'Save entry'}
          </button>

          {entry && onDelete ? (
            confirmDelete ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="h-11 rounded-2xl border border-line text-sm text-oatmeal"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  className="h-11 rounded-2xl bg-truffle text-sm font-semibold text-palladian"
                >
                  Confirm delete
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-truffle/40 text-sm text-flame"
              >
                <Trash2 className="h-4 w-4" />
                Delete entry
              </button>
            )
          ) : null}
        </div>
      </form>
    </div>
  )
}

function ChipGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mb-3 min-w-0 max-w-full">
      <p className="mb-1.5 text-xs uppercase tracking-wide text-oatmeal">{label}</p>
      <div className="flex max-w-full flex-wrap gap-2">{children}</div>
    </div>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-10 max-w-full rounded-full px-3 text-sm font-medium ${
        active ? 'bg-flame text-abyss' : 'border border-line bg-abyss text-oatmeal'
      }`}
    >
      {children}
    </button>
  )
}
