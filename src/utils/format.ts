import { CurrencyCode, Transaction } from '../types/finance'
import { CATEGORY_MAP } from '../data/categories'

const CURRENCY_CONFIG: Record<CurrencyCode, { locale: string; symbol: string; decimals: number }> = {
  ARS: { locale: 'es-AR', symbol: '$', decimals: 0 },
  USD: { locale: 'en-US', symbol: 'US$', decimals: 2 },
  EUR: { locale: 'es-ES', symbol: '€', decimals: 2 },
}

export function formatMoney(amount: number, currency: CurrencyCode, compact = false): string {
  const cfg = CURRENCY_CONFIG[currency]
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''

  if (compact) {
    if (abs >= 1_000_000) {
      return `${sign}${cfg.symbol}${(abs / 1_000_000).toFixed(1)}M`
    }
    if (abs >= 1_000) {
      return `${sign}${cfg.symbol}${(abs / 1_000).toFixed(0)}k`
    }
  }

  const formatted = new Intl.NumberFormat(cfg.locale, {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  }).format(abs)

  return `${sign}${cfg.symbol}${formatted}`
}

export function getMonthKey(date: Date = new Date()): string {
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  return `${yyyy}-${mm}`
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number)
  const d = new Date(y, m - 1 + deltaMonths, 1)
  return getMonthKey(d)
}

export function formatMonthLabel(monthKey: string, short = false): string {
  const [y, m] = monthKey.split('-').map(Number)
  const d = new Date(y, m - 1, 1)
  const label = new Intl.DateTimeFormat('es-AR', {
    month: short ? 'short' : 'long',
    year: short ? undefined : 'numeric',
  }).format(d)
  return label.charAt(0).toUpperCase() + label.slice(1).replace('.', '')
}

export function formatDateShort(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function getTodayISO(): string {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function exportTransactionsCSV(
  transactions: Transaction[],
  accountNames: Record<string, string>,
): void {
  const header = ['Fecha', 'Tipo', 'Descripción', 'Categoría', 'Cuenta', 'Monto', 'Recurrente', 'Notas']
  const rows = transactions.map((tx) => [
    tx.date,
    tx.type === 'income' ? 'Ingreso' : 'Gasto',
    `"${tx.description.replace(/"/g, '""')}"`,
    `"${CATEGORY_MAP[tx.categoryId]?.label ?? tx.categoryId}"`,
    `"${accountNames[tx.accountId] ?? tx.accountId}"`,
    tx.type === 'income' ? tx.amount : -tx.amount,
    tx.recurring ? 'Sí' : 'No',
    `"${(tx.notes ?? '').replace(/"/g, '""')}"`,
  ])

  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `clarity-movimientos-${getTodayISO()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
