import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  PiggyBank,
  Repeat,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  Account,
  ActiveTab,
  Budget,
  CurrencyCode,
  ExpenseCategoryId,
  SavingsGoal,
  Transaction,
} from '../types/finance'
import { CATEGORY_MAP } from '../data/categories'
import { formatDateShort, formatMoney } from '../utils/format'
import { CategoryIcon } from './CategoryIcon'
import { CashflowChart } from './CashflowChart'
import { CategoryDonut } from './CategoryDonut'

interface DashboardViewProps {
  currency: CurrencyCode
  selectedMonth: string
  onSelectMonth: (monthKey: string) => void
  totalNetWorth: number
  monthSummary: {
    income: number
    expense: number
    net: number
    savingsRate: number
    incomeDelta: number | null
    expenseDelta: number | null
  }
  lastSixMonthsSeries: { monthKey: string; income: number; expense: number; net: number }[]
  expensesByCategory: { categoryId: ExpenseCategoryId; amount: number }[]
  monthTransactions: Transaction[]
  accounts: Account[]
  budgets: Budget[]
  goals: SavingsGoal[]
  onNavigate: (tab: ActiveTab) => void
  onEditTransaction: (tx: Transaction) => void
}

export function DashboardView({
  currency,
  selectedMonth,
  onSelectMonth,
  totalNetWorth,
  monthSummary,
  lastSixMonthsSeries,
  expensesByCategory,
  monthTransactions,
  accounts,
  budgets,
  goals,
  onNavigate,
  onEditTransaction,
}: DashboardViewProps) {
  const accountMap = Object.fromEntries(accounts.map((a) => [a.id, a.name]))
  const spentMap = Object.fromEntries(expensesByCategory.map((e) => [e.categoryId, e.amount]))

  const topBudgets = budgets
    .map((b) => {
      const spent = spentMap[b.categoryId] ?? 0
      const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0
      return { ...b, spent, pct }
    })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4)

  return (
    <>
      {/* KPIs */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Patrimonio total</span>
            <div className="kpi-icon" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}>
              <Wallet size={18} />
            </div>
          </div>
          <div className="kpi-value">{formatMoney(totalNetWorth, currency)}</div>
          <div className="kpi-meta">
            <span>Suma de {accounts.length} cuentas activas</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Ingresos del mes</span>
            <div className="kpi-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent)' }}>
            {formatMoney(monthSummary.income, currency)}
          </div>
          <div className="kpi-meta">
            {monthSummary.incomeDelta !== null ? (
              <span className={`badge ${monthSummary.incomeDelta >= 0 ? 'badge-success' : 'badge-danger'}`}>
                {monthSummary.incomeDelta >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {Math.abs(monthSummary.incomeDelta)}% vs mes ant.
              </span>
            ) : (
              <span>Sin comparación previa</span>
            )}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Gastos del mes</span>
            <div className="kpi-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
              <TrendingDown size={18} />
            </div>
          </div>
          <div className="kpi-value">{formatMoney(monthSummary.expense, currency)}</div>
          <div className="kpi-meta">
            {monthSummary.expenseDelta !== null ? (
              <span className={`badge ${monthSummary.expenseDelta <= 0 ? 'badge-success' : 'badge-danger'}`}>
                {monthSummary.expenseDelta > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {Math.abs(monthSummary.expenseDelta)}% vs mes ant.
              </span>
            ) : (
              <span>Sin comparación previa</span>
            )}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Balance y ahorro</span>
            <div className="kpi-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
              <PiggyBank size={18} />
            </div>
          </div>
          <div
            className="kpi-value"
            style={{ color: monthSummary.net >= 0 ? 'var(--accent)' : 'var(--danger)' }}
          >
            {monthSummary.net >= 0 ? '+' : ''}
            {formatMoney(monthSummary.net, currency)}
          </div>
          <div className="kpi-meta">
            <span
              className={`badge ${
                monthSummary.savingsRate >= 20
                  ? 'badge-success'
                  : monthSummary.savingsRate > 0
                    ? 'badge-warning'
                    : 'badge-danger'
              }`}
            >
              Tasa de ahorro: {monthSummary.savingsRate}%
            </span>
          </div>
        </div>
      </section>

      {/* Charts */}
      <section className="dashboard-charts">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Flujo de caja (últimos 6 meses)</h2>
              <p className="card-subtitle">Comparativa mensual de ingresos y gastos</p>
            </div>
          </div>
          <CashflowChart
            data={lastSixMonthsSeries}
            currency={currency}
            selectedMonth={selectedMonth}
            onSelectMonth={onSelectMonth}
          />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Gastos por categoría</h2>
              <p className="card-subtitle">Distribución del mes seleccionado</p>
            </div>
          </div>
          <CategoryDonut items={expensesByCategory} currency={currency} />
        </div>
      </section>

      {/* Recent transactions + Budgets & Goals snapshot */}
      <section className="dashboard-bottom">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Últimos movimientos</h2>
              <p className="card-subtitle">
                {monthTransactions.length} registrados en este mes
              </p>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('transactions')}
            >
              Ver todos <ChevronRight size={14} />
            </button>
          </div>

          {monthTransactions.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 12px' }}>
              <div className="empty-state-title">Todavía no hay movimientos este mes</div>
              <div style={{ fontSize: 13 }}>
                Usá el botón &ldquo;Nuevo movimiento&rdquo; arriba a la derecha para empezar.
              </div>
            </div>
          ) : (
            <div className="tx-list">
              {monthTransactions.slice(0, 6).map((tx) => {
                const cat = CATEGORY_MAP[tx.categoryId]
                return (
                  <div
                    key={tx.id}
                    className="tx-row"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onEditTransaction(tx)}
                  >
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
                            <Repeat size={12} color="var(--text-muted)" />
                          )}
                        </div>
                        <div className="tx-sub">
                          <span>{cat?.label}</span>
                          <span>•</span>
                          <span>{accountMap[tx.accountId] ?? 'Cuenta'}</span>
                          <span>•</span>
                          <span>{formatDateShort(tx.date)}</span>
                        </div>
                      </div>
                    </div>
                    <div className={`tx-amount ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '-'}
                      {formatMoney(tx.amount, currency)}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Estado de presupuestos</h2>
                <p className="card-subtitle">Categorías con mayor consumo</p>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('budgets')}
              >
                Gestionar <ChevronRight size={14} />
              </button>
            </div>

            {topBudgets.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Aún no configuraste presupuestos mensuales.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {topBudgets.map((b) => {
                  const cat = CATEGORY_MAP[b.categoryId]
                  const barColor =
                    b.pct >= 100 ? '#f43f5e' : b.pct >= 75 ? '#f59e0b' : '#10b981'
                  return (
                    <div key={b.categoryId} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                        <span style={{ fontWeight: 600 }}>{cat?.label}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          <strong style={{ color: 'var(--text)' }}>
                            {formatMoney(b.spent, currency)}
                          </strong>{' '}
                          / {formatMoney(b.limit, currency)} ({b.pct}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${Math.min(100, b.pct)}%`,
                            background: barColor,
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Metas de ahorro</h2>
                <p className="card-subtitle">Progreso hacia tus objetivos</p>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('goals')}
              >
                Ver metas <ChevronRight size={14} />
              </button>
            </div>

            {goals.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Creá tu primera meta para seguir tu ahorro mes a mes.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {goals.slice(0, 3).map((g) => {
                  const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0
                  return (
                    <div key={g.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                        <span style={{ fontWeight: 600 }}>{g.name}</span>
                        <span style={{ fontWeight: 700, color: g.color }}>{pct}%</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${pct}%`, background: g.color }}
                        />
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {formatMoney(g.currentAmount, currency)} de {formatMoney(g.targetAmount, currency)}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
