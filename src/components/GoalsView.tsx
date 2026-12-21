import { FormEvent, useState } from 'react'
import { Calendar, Plus, Target, Trash2 } from 'lucide-react'
import { CurrencyCode, SavingsGoal } from '../types/finance'
import { formatDateShort, formatMoney } from '../utils/format'

const GOAL_COLORS = ['#10b981', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ec4899', '#14b8a6']

interface GoalsViewProps {
  goals: SavingsGoal[]
  currency: CurrencyCode
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void
  onContribute: (id: string, amount: number) => void
  onDeleteGoal: (id: string) => void
}

function monthsUntil(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number)
  const target = new Date(y, m - 1, d)
  const now = new Date()
  const diffMonths = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth())
  return Math.max(1, diffMonths)
}

export function GoalsView({
  goals,
  currency,
  onAddGoal,
  onContribute,
  onDeleteGoal,
}: GoalsViewProps) {
  const [name, setName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [currentAmount, setCurrentAmount] = useState('')
  const [deadline, setDeadline] = useState('')
  const [color, setColor] = useState(GOAL_COLORS[0])
  const [contribAmounts, setContribAmounts] = useState<Record<string, string>>({})

  const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0)
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0)

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    const target = Number(targetAmount)
    const current = Number(currentAmount) || 0
    if (!name.trim() || !target || target <= 0 || !deadline) return
    onAddGoal({
      name: name.trim(),
      targetAmount: target,
      currentAmount: current,
      deadline,
      color,
    })
    setName('')
    setTargetAmount('')
    setCurrentAmount('')
    setDeadline('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Summary */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 className="card-title">Total ahorrado en metas</h2>
          <p className="card-subtitle">
            {goals.length} metas activas — objetivo acumulado {formatMoney(totalTarget, currency)}
          </p>
        </div>
        <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--accent)' }}>
          {formatMoney(totalSaved, currency)}
        </div>
      </div>

      {/* Create goal form */}
      <form className="card" onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card-title">Nueva meta de ahorro</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
          <label className="field">
            <span className="field-label">Nombre</span>
            <input
              type="text"
              className="input"
              placeholder="Ej: Viaje, Auto, Fondo..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Objetivo</span>
            <input
              type="number"
              className="input"
              placeholder="1500000"
              min="1"
              step="any"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Ahorro inicial</span>
            <input
              type="number"
              className="input"
              placeholder="0"
              min="0"
              step="any"
              value={currentAmount}
              onChange={(e) => setCurrentAmount(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field-label">Fecha objetivo</span>
            <input
              type="date"
              className="input"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="field-label">Color:</span>
            {GOAL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 99,
                  background: c,
                  border: color === c ? '2px solid var(--text)' : '2px solid transparent',
                }}
                aria-label={c}
              />
            ))}
          </div>

          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> Crear meta
          </button>
        </div>
      </form>

      {/* Goals grid */}
      {goals.length === 0 ? (
        <div className="card empty-state">
          <Target size={32} />
          <div className="empty-state-title">Todavía no creaste ninguna meta</div>
          <div style={{ fontSize: 13 }}>
            Definí un objetivo arriba para visualizar cuánto te falta mes a mes.
          </div>
        </div>
      ) : (
        <div className="cards-grid-3">
          {goals.map((g) => {
            const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0
            const remaining = Math.max(0, g.targetAmount - g.currentAmount)
            const monthlyNeeded = remaining > 0 ? Math.ceil(remaining / monthsUntil(g.deadline)) : 0

            return (
              <div key={g.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15.5 }}>{g.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                      <Calendar size={12} /> Meta: {formatDateShort(g.deadline)} ({g.deadline.slice(0, 4)})
                    </div>
                  </div>
                  <button
                    className="icon-btn"
                    onClick={() => onDeleteGoal(g.id)}
                    style={{ color: 'var(--danger)' }}
                    title="Eliminar meta"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                    <span style={{ fontSize: 20, fontWeight: 800, color: g.color }}>
                      {formatMoney(g.currentAmount, currency)}
                    </span>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)' }}>
                      {pct}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: g.color }} />
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                    Objetivo: {formatMoney(g.targetAmount, currency)}
                    {remaining > 0
                      ? ` • Sugerido: ${formatMoney(monthlyNeeded, currency)}/mes`
                      : ' • ¡Meta completada!'}
                  </div>
                </div>

                <form
                  style={{ display: 'flex', gap: 8, marginTop: 'auto' }}
                  onSubmit={(e) => {
                    e.preventDefault()
                    const val = Number(contribAmounts[g.id])
                    if (val && val > 0) {
                      onContribute(g.id, val)
                      setContribAmounts((prev) => ({ ...prev, [g.id]: '' }))
                    }
                  }}
                >
                  <input
                    type="number"
                    className="input"
                    style={{ height: 34, fontSize: 13 }}
                    placeholder="Sumar ahorro..."
                    min="1"
                    step="any"
                    value={contribAmounts[g.id] ?? ''}
                    onChange={(e) =>
                      setContribAmounts((prev) => ({ ...prev, [g.id]: e.target.value }))
                    }
                  />
                  <button type="submit" className="btn btn-secondary btn-sm">
                    + Aportar
                  </button>
                </form>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
