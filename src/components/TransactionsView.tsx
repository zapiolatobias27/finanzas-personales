import { useMemo, useState } from 'react'
import { Download, Pencil, Repeat, Search, Trash2 } from 'lucide-react'
import { Account, CurrencyCode, Transaction } from '../types/finance'
import { ALL_CATEGORIES, CATEGORY_MAP } from '../data/categories'
import { exportTransactionsCSV, formatDateShort, formatMoney, formatMonthLabel } from '../utils/format'
import { CategoryIcon } from './CategoryIcon'

interface TransactionsViewProps {
  transactions: Transaction[]
  accounts: Account[]
  currency: CurrencyCode
  selectedMonth: string
  onEdit: (tx: Transaction) => void
  onDelete: (id: string) => void
}

export function TransactionsView({
  transactions,
  accounts,
  currency,
  selectedMonth,
  onEdit,
  onDelete,
}: TransactionsViewProps) {
  const [search, setSearch] = useState('')
  const [scope, setScope] = useState<'month' | 'all'>('month')
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all')
  const [catFilter, setCatFilter] = useState('all')
  const [accFilter, setAccFilter] = useState('all')

  const accountMap = useMemo(
    () => Object.fromEntries(accounts.map((a) => [a.id, a.name])),
    [accounts],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return transactions
      .filter((tx) => {
        if (scope === 'month' && !tx.date.startsWith(selectedMonth)) return false
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false
        if (catFilter !== 'all' && tx.categoryId !== catFilter) return false
        if (accFilter !== 'all' && tx.accountId !== accFilter) return false
        if (q) {
          const catLabel = CATEGORY_MAP[tx.categoryId]?.label.toLowerCase() ?? ''
          const accLabel = (accountMap[tx.accountId] ?? '').toLowerCase()
          const hay = `${tx.description} ${tx.notes ?? ''} ${catLabel} ${accLabel}`.toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [transactions, scope, selectedMonth, typeFilter, catFilter, accFilter, search, accountMap])

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount
      else expense += tx.amount
    }
    return { income, expense, net: income - expense }
  }, [filtered])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Filters */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="filters-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="input"
              placeholder="Buscar por descripción, categoría o cuenta..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select filter-select"
            value={scope}
            onChange={(e) => setScope(e.target.value as 'month' | 'all')}
          >
            <option value="month">Solo {formatMonthLabel(selectedMonth)}</option>
            <option value="all">Todo el historial</option>
          </select>

          <select
            className="select filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | 'income' | 'expense')}
          >
            <option value="all">Ingresos y gastos</option>
            <option value="income">Solo ingresos</option>
            <option value="expense">Solo gastos</option>
          </select>

          <select
            className="select filter-select"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
          >
            <option value="all">Todas las categorías</option>
            {ALL_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            className="select filter-select"
            value={accFilter}
            onChange={(e) => setAccFilter(e.target.value)}
          >
            <option value="all">Todas las cuentas</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <button
            className="btn btn-secondary"
            onClick={() => exportTransactionsCSV(filtered, accountMap)}
            disabled={filtered.length === 0}
          >
            <Download size={15} /> Exportar CSV
          </button>
        </div>

        {/* Summary strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            paddingTop: 12,
            borderTop: '1px solid var(--border)',
            fontSize: 13,
          }}
        >
          <span style={{ color: 'var(--text-muted)' }}>
            Mostrando <strong style={{ color: 'var(--text)' }}>{filtered.length}</strong> movimientos
          </span>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <span>
              Ingresos:{' '}
              <strong style={{ color: 'var(--accent)' }}>
                +{formatMoney(totals.income, currency)}
              </strong>
            </span>
            <span>
              Gastos:{' '}
              <strong style={{ color: 'var(--danger)' }}>
                -{formatMoney(totals.expense, currency)}
              </strong>
            </span>
            <span>
              Neto:{' '}
              <strong style={{ color: totals.net >= 0 ? 'var(--accent)' : 'var(--danger)' }}>
                {totals.net >= 0 ? '+' : ''}
                {formatMoney(totals.net, currency)}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">No encontramos movimientos con esos filtros</div>
            <div style={{ fontSize: 13 }}>
              Probá cambiar el filtro de mes o agregá un movimiento nuevo.
            </div>
          </div>
        ) : (
          <div className="tx-list">
            {filtered.map((tx) => {
              const cat = CATEGORY_MAP[tx.categoryId]
              return (
                <div key={tx.id} className="tx-row">
                  <div className="tx-left">
                    <div
                      className="tx-icon"
                      style={{
                        background: `${cat?.color ?? '#64748b'}22`,
                        color: cat?.color ?? '#64748b',
                      }}
                    >
                      <CategoryIcon name={cat?.icon ?? 'MoreHorizontal'} size={18} />
                    </div>
                    <div className="tx-info">
                      <div className="tx-desc">
                        {tx.description}
                        {tx.recurring && (
                          <span className="badge badge-blue" style={{ padding: '2px 7px', fontSize: 10.5 }}>
                            <Repeat size={10} /> Recurrente
                          </span>
                        )}
                      </div>
                      <div className="tx-sub">
                        <span>{cat?.label}</span>
                        <span>•</span>
                        <span>{accountMap[tx.accountId] ?? 'Cuenta'}</span>
                        <span>•</span>
                        <span>{formatDateShort(tx.date)}</span>
                        {tx.notes && (
                          <>
                            <span>•</span>
                            <span style={{ fontStyle: 'italic' }}>{tx.notes}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="tx-right">
                    <div className={`tx-amount ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '-'}
                      {formatMoney(tx.amount, currency)}
                    </div>
                    <div className="tx-actions">
                      <button
                        className="icon-btn"
                        onClick={() => onEdit(tx)}
                        title="Editar"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="icon-btn"
                        onClick={() => onDelete(tx.id)}
                        title="Eliminar"
                        style={{ color: 'var(--danger)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
