import { useMemo, useState } from 'react'
import { ActionBar } from './components/ActionBar'
import { DaySwitcher } from './components/DaySwitcher'
import { EntrySheet } from './components/EntrySheet'
import { HeaderBar } from './components/HeaderBar'
import { HomeChartCard } from './components/HomeChartCard'
import { Ledger } from './components/Ledger'
import { LoginScreen } from './components/LoginScreen'
import { ReportSheet } from './components/ReportSheet'
import { SummaryPanel } from './components/SummaryPanel'
import { WalletSwitcher } from './components/WalletSwitcher'
import { useAuth } from './hooks/useAuth'
import { useTripData } from './hooks/useTripData'
import { filterEntries, matchesWallet, tripDayKeys } from './lib/money'
import type {
  CenterMode,
  DayScope,
  EntryType,
  LedgerFilter,
  TripEntry,
  TripEntryInput,
  WalletScope,
} from './types'

export default function App() {
  const auth = useAuth()
  const signedIn = Boolean(auth.user && auth.allowed)
  const trip = useTripData(signedIn, auth.user?.email ?? null)

  const [walletScope, setWalletScope] = useState<WalletScope>('trip_fund')
  const [dayScope, setDayScope] = useState<DayScope>('all')
  const [centerMode, setCenterMode] = useState<CenterMode>('cash')
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>('all')
  const [query, setQuery] = useState('')
  const [sheetType, setSheetType] = useState<EntryType>('expense')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<TripEntry | null>(null)
  const [exporting, setExporting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [reportFile, setReportFile] = useState<{ blob: Blob; filename: string } | null>(null)

  const days = useMemo(() => tripDayKeys(trip.entries), [trip.entries])
  const scopedEntries = useMemo(
    () => filterEntries(trip.entries, walletScope, dayScope),
    [trip.entries, walletScope, dayScope],
  )
  const walletEntries = useMemo(
    () => trip.entries.filter((entry) => matchesWallet(entry, walletScope)),
    [trip.entries, walletScope],
  )

  if (auth.loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ink pt-[env(safe-area-inset-top)] text-oatmeal">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-20 h-[max(12px,env(safe-area-inset-top))] bg-ink"
        />
        Loading Tripperr…
      </div>
    )
  }

  if (!signedIn) {
    return (
      <LoginScreen
        configured={auth.configured}
        error={auth.error}
        onGoogleSignIn={auth.signInWithGoogle}
      />
    )
  }

  function openCreate(type: EntryType) {
    setEditing(null)
    setSheetType(type)
    setSheetOpen(true)
  }

  function openEdit(entry: TripEntry) {
    setEditing(entry)
    setSheetType(entry.type)
    setSheetOpen(true)
  }

  async function handleSave(input: TripEntryInput) {
    if (editing) await trip.updateEntry(editing.id, input)
    else await trip.createEntry(input)
  }

  async function handleExport() {
    setExporting(true)
    setActionError(null)
    try {
      const { createTripReport } = await import('./lib/pdf')
      const report = await createTripReport({
        entries: walletEntries,
        budget: trip.budget,
        walletScope,
      })
      setReportFile(report)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not export the PDF.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="min-h-dvh bg-ink text-palladian">
      <div className="min-h-dvh bg-abyss">
        <HeaderBar
          email={auth.user?.email ?? ''}
          exporting={exporting}
          onExport={() => void handleExport()}
          onSignOut={() => void auth.signOut()}
        />

        <main className="mx-auto max-w-lg px-4 pb-28 pt-3">
          <DaySwitcher days={days} value={dayScope} onChange={setDayScope} />
          <div className="mt-2">
            <WalletSwitcher value={walletScope} onChange={setWalletScope} />
          </div>

          {trip.error || actionError ? (
            <p className="mt-3 rounded-2xl border border-truffle/40 bg-truffle/15 px-3 py-2 text-sm">
              {trip.error ?? actionError}
            </p>
          ) : null}

          <div className="mt-3">
            <HomeChartCard
              scopedEntries={scopedEntries}
              budgetEntries={walletEntries}
              budget={trip.budget}
              centerMode={centerMode}
              onToggleCenter={() => setCenterMode((mode) => (mode === 'cash' ? 'spent' : 'cash'))}
              onSaveBudget={trip.updateBudget}
            />
          </div>

          <SummaryPanel entries={walletEntries} />
          <Ledger
            entries={walletEntries}
            filter={ledgerFilter}
            query={query}
            onFilter={setLedgerFilter}
            onQuery={setQuery}
            onSelect={openEdit}
          />
        </main>
      </div>

      <ActionBar onExpense={() => openCreate('expense')} onIncome={() => openCreate('income')} />
      <EntrySheet
        open={sheetOpen}
        type={sheetType}
        entry={editing}
        currentEmail={auth.user?.email ?? ''}
        walletScope={walletScope}
        onClose={() => setSheetOpen(false)}
        onSave={handleSave}
        onDelete={trip.deleteEntry}
      />
      {reportFile ? (
        <ReportSheet
          blob={reportFile.blob}
          filename={reportFile.filename}
          onClose={() => setReportFile(null)}
          onError={setActionError}
        />
      ) : null}
    </div>
  )
}
