import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  APP_NAME,
  TRIP_START_LABEL,
} from './constants'
import {
  colomboDateKey,
  displayPerson,
  familyName,
  formatDayHeading,
  formatLkr,
  formatStamp,
  formatTime,
} from './format'
import {
  categoryTotals,
  personIncomeTotals,
  sumByType,
  walletScopeLabel,
} from './money'
import type { TripEntry, WalletScope } from '../types'

type PdfDoc = jsPDF & { lastAutoTable?: { finalY: number } }

function nextY(doc: PdfDoc, fallback: number): number {
  return (doc.lastAutoTable?.finalY ?? fallback) + 10
}

export type TripReportFile = {
  blob: Blob
  filename: string
}

export async function createTripReport(options: {
  entries: TripEntry[]
  budget: number
  walletScope: WalletScope
}): Promise<TripReportFile> {
  const { entries, budget, walletScope } = options
  const received = sumByType(entries, 'income')
  const spent = sumByType(entries, 'expense')
  const remaining = received - spent
  const usedPct = budget > 0 ? (spent / budget) * 100 : 0
  const categories = categoryTotals(entries)
  const contributions = personIncomeTotals(entries)
  const chronological = [...entries].sort(
    (a, b) => new Date(a.entry_date).getTime() - new Date(b.entry_date).getTime(),
  )

  const doc = new jsPDF({ unit: 'pt', format: 'a4' }) as PdfDoc
  const pageWidth = doc.internal.pageSize.getWidth()
  const today = colomboDateKey(new Date())

  doc.setFillColor(27, 38, 50)
  doc.rect(0, 0, pageWidth, 92, 'F')
  doc.setTextColor(238, 233, 223)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text(`${APP_NAME} Report — ${TRIP_START_LABEL}`, 40, 40)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(201, 193, 177)
  doc.text('4 travelers  ·  Sri Lankan Rupees (LKR)', 40, 60)
  doc.text(
    `Generated ${formatStamp()}  ·  Scope: ${walletScopeLabel(walletScope)}`,
    40,
    76,
  )

  autoTable(doc, {
    startY: 112,
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 10, textColor: [27, 38, 50], cellPadding: 6 },
    headStyles: { fillColor: [44, 59, 77], textColor: [238, 233, 223], fontStyle: 'bold' },
    head: [['KPI', 'Value']],
    body: [
      ['Estimated Budget', formatLkr(budget)],
      ['Percentage of budget used', `${usedPct.toFixed(1)}%`],
      ['Total Money Received', formatLkr(received)],
      ['Total Spent', formatLkr(spent)],
      ['Net Remaining Balance', formatLkr(remaining)],
    ],
  })

  autoTable(doc, {
    startY: nextY(doc, 220),
    head: [['Category', 'Amount', 'Percentage of spend']],
    body: Object.entries(categories)
      .filter(([, amount]) => amount > 0)
      .map(([category, amount]) => [
        category,
        formatLkr(amount),
        spent > 0 ? `${((amount / spent) * 100).toFixed(1)}%` : '0%',
      ]),
    styles: { font: 'helvetica', fontSize: 10, cellPadding: 6 },
    headStyles: { fillColor: [163, 81, 57], textColor: 255, fontStyle: 'bold' },
  })

  autoTable(doc, {
    startY: nextY(doc, 320),
    head: [['Person', 'Contributed']],
    body:
      Object.keys(contributions).length > 0
        ? Object.entries(contributions).map(([person, amount]) => [person, formatLkr(amount)])
        : [['—', formatLkr(0)]],
    styles: { font: 'helvetica', fontSize: 10, cellPadding: 6 },
    headStyles: { fillColor: [255, 177, 98], textColor: [27, 38, 50], fontStyle: 'bold' },
  })

  let running = 0
  autoTable(doc, {
    startY: nextY(doc, 400),
    head: [['Date', 'Time', 'Type', 'Title', 'Category', 'Person', 'Added by', 'Wallet', 'Amount', 'Balance']],
    body: chronological.map((entry) => {
      running += entry.type === 'income' ? entry.amount : -entry.amount
      return [
        formatDayHeading(colomboDateKey(entry.entry_date)),
        formatTime(entry.entry_date),
        entry.type === 'income' ? 'Income' : 'Expense',
        entry.title,
        entry.category,
        displayPerson(entry.person, entry.created_by_email),
        familyName(entry.created_by_email),
        entry.wallet === 'trip_fund' ? 'Trip Fund' : 'Purse',
        `${entry.type === 'income' ? '+' : '-'}${formatLkr(entry.amount)}`,
        formatLkr(running),
      ]
    }),
    styles: { font: 'helvetica', fontSize: 7, cellPadding: 3 },
    headStyles: { fillColor: [27, 38, 50], textColor: [238, 233, 223], fontStyle: 'bold' },
    columnStyles: {
      8: { halign: 'right' },
      9: { halign: 'right' },
    },
  })

  return {
    blob: doc.output('blob'),
    filename: `Tripperr-Report-${today}.pdf`,
  }
}
