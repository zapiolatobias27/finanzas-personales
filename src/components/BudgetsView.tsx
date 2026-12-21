import { FormEvent, useState } from 'react'
import { AlertTriangle, CheckCircle2, Plus, Trash2 } from 'lucide-react'
import { Budget, CurrencyCode, ExpenseCategoryId } from '../types/finance'
import { CATEGORY_MAP, EXPENSE_CATEGORIES } from '../data/categories'
import { formatMoney } from '../utils/format'
import { CategoryIcon } from './CategoryIcon'

interface BudgetsViewProps {
  budgets: Budget[]
  expensesByCategory: { categoryId: ExpenseCategoryId; amount: number }[]
  currency: CurrencyCode
  onSetBudget: (categoryId: ExpenseCategoryId, limit: number) => void
  onDeleteBudget: (categoryId: ExpenseCategoryId) => void
}

export function BudgetsView({
  budgets,
  expensesByCategory,
  currency,
  onSetBudget,
  onDeleteBudget,
}: BudgetsViewProps) {
  const [selectedCat, setSelectedCat] = useState<ExpenseCategoryId>('educacion')
  const [limitInput, setLimitInput] = useState('')
  const [editingCat, setEditingCat] = useState<ExpenseCategoryId | null>(null)
  const [editValue, setEditValue] = useState('')

  const spentMap = Object.fromEntries(
    expensesByCategory.map((e) => [e.categoryId, e.amount]),
  )

  const configuredIds = new Set(budgets.map((b) => b.categoryId))
  const unconfigured = EXPENSE_CATEGORIES.filter(
    (c) => !configuredIds.has(c.id as ExpenseCategoryId),
  )

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0)
  const totalBudgetSpent = budgets.reduce(
    (sum, b) => sum + (spentMap[b.categoryId] ?? 0),
    0,
  )
  const totalPct = totalBudget > 0 ? Math.round((totalBudgetSpent / totalBudget) * 100) : 0

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const num = Number(limitInput)
    const targetCat = unconfigured.some((c) => c.id === selectedCat)
      ? selectedCat
      : (unconfigured[0]?.id as ExpenseCategoryId | undefined)
    if (!targetCat || !num || num <= 0) return
    onSetBudget(targetCat, num)
    setLimitInput('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Global summary */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 14,
          }}
        >
          <div>
            <h2 className="card-title">Resumen de presupuestos del mes</h2>
            <p className="card-subtitle">
              Gastado {formatMoney(totalBudgetSpent, currency)} de{' '}
              {formatMoney(totalBudget, currency)} presupuestados
            </p>
          </div>
          <span
            className={`badge ${
              totalPct >= 100
                ? 'badge-danger'
                : totalPct >= 80
                  ? 'badge-warning'
                  : 'badge-success'
            }`}
            style={{ fontSize: 13, padding: '6px 12px' }}
          >
            {totalPct}% utilizado
          </span>
        </div>
        <div className="progress-track" style={{ height: 11 }}>
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(100, totalPct)}%`,
              background:
                totalPct >= 100
                  ? '#f43f5e'
                  : totalPct >= 80
                    ? '#f59e0b'
                    : '#10b981',
            }}
          />
        </div>
      </div>

      {/* Add new budget */}
      {unconfigured.length > 0 && (
        <form
          className="card"
          onSubmit={handleAdd}
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <label className="field" style={{ flex: 1, minWidth: 180 }}>
            <span className="field-label">Agregar presupuesto a categoría</span>
            <select
              className="select"
              value={
                unconfigured.some((c) => c.id === selectedCat)
                  ? selectedCat
                  : unconfigured[0].id
              }
              onChange={(e) => setSelectedCat(e.target.value as ExpenseCategoryId)}
            >
              {unconfigured.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field" style={{ flex: 1, minWidth: 160 }}>
            <span className="field-label">Límite mensual</span>
            <input
              type="number"
              className="input"
              placeholder="Ej: 150000"
              min="1"
              step="any"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" style={{ height: 38 }}>
            <Plus size={16} /> Definir límite
          </button>
        </form>
      )}

      {/* Budget cards */}
      {budgets.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-title">Todavía no tenés presupuestos configurados</div>
          <div style={{ fontSize: 13 }}>
            Elegí una categoría arriba para controlar tu tope de gasto mensual.
          </div>
        </div>
      ) : (
        <div className="cards-grid-2">
          {budgets.map((b) => {
            const cat = CATEGORY_MAP[b.categoryId]
            const spent = spentMap[b.categoryId] ?? 0
            const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0
            const remaining = b.limit - spent
            const statusColor =
              pct >= 100 ? '#f43f5e' : pct >= 75 ? '#f59e0b' : '#10b981'

            const isEditing = editingCat === b.categoryId

            return (
              <div key={b.categoryId} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      className="tx-icon"
                      style={{
                        background: `${cat?.color ?? '#64748b'}22`,
                        color: cat?.color ?? '#64748b',
                      }}
                    >
                      <CategoryIcon name={cat?.icon ?? 'MoreHorizontal'} size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{cat?.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {remaining >= 0
                          ? `Disponible: ${formatMoney(remaining, currency)}`
                          : `Excedido por ${formatMoney(Math.abs(remaining), currency)}`}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      className={`badge ${
                        pct >= 100
                          ? 'badge-danger'
                          : pct >= 75
                            ? 'badge-warning'
                            : 'badge-success'
                      }`}
                    >
                      {pct >= 100 ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
                      {pct}%
                    </span>
                    <button
                      className="icon-btn"
                      onClick={() => onDeleteBudget(b.categoryId)}
                      title="Quitar presupuesto"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, pct)}%`,
                      background: statusColor,
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 13,
                  }}
                >
                  <span>
                    Gastado: <strong>{formatMoney(spent, currency)}</strong>
                  </span>

                  {isEditing ? (
                    <form
                      style={{ display: 'flex', gap: 6, alignItems: 'center' }}
                      onSubmit={(e) => {
                        e.preventDefault()
                        const val = Number(editValue)
                        if (val > 0) onSetBudget(b.categoryId, val)
                        setEditingCat(null)
                      }}
                    >
                      <input
                        type="number"
                        className="input"
                        style={{ width: 110, height: 30, fontSize: 12.5 }}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        autoFocus
                      />
                      <button type="submit" className="btn btn-primary btn-sm">
                        OK
                      </button>
                    </form>
                  ) : (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingCat(b.categoryId)
                        setEditValue(String(b.limit))
                      }}
                    >
                      Tope: {formatMoney(b.limit, currency)}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
