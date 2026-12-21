import { useState } from 'react'
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Moon,
  PieChart,
  Plus,
  Sun,
  Target,
  Wallet,
} from 'lucide-react'
import { ActiveTab, CurrencyCode, Transaction } from './types/finance'
import { useFinanceStore } from './hooks/useFinanceStore'
import { formatMoney, formatMonthLabel, getMonthKey, shiftMonthKey } from './utils/format'
import { DashboardView } from './components/DashboardView'
import { TransactionsView } from './components/TransactionsView'
import { BudgetsView } from './components/BudgetsView'
import { GoalsView } from './components/GoalsView'
import { AccountsView } from './components/AccountsView'
import { TransactionModal } from './components/TransactionModal'

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
  { id: 'transactions', label: 'Movimientos', icon: ArrowLeftRight },
  { id: 'budgets', label: 'Presupuestos', icon: PieChart },
  { id: 'goals', label: 'Metas', icon: Target },
  { id: 'accounts', label: 'Cuentas', icon: Wallet },
]

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard')
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getMonthKey())
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)

  const store = useFinanceStore(selectedMonth)
  const { state } = store

  const openNewTx = () => {
    setEditingTx(null)
    setModalOpen(true)
  }

  const openEditTx = (tx: Transaction) => {
    setEditingTx(tx)
    setModalOpen(true)
  }

  const handleSaveTx = (tx: Omit<Transaction, 'id'>, editId?: string) => {
    if (editId) {
      store.updateTransaction(editId, tx)
    } else {
      store.addTransaction(tx)
    }
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab)!

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">C</div>
          <div>
            <div className="brand-title">Clarity</div>
            <div className="brand-subtitle">Finanzas personales</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-networth">
            <div className="sidebar-networth-label">Patrimonio neto</div>
            <div className="sidebar-networth-value">
              {formatMoney(store.totalNetWorth, state.currency)}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <h1 className="page-title">{currentNav.label}</h1>
          </div>

          <div className="topbar-controls">
            <div className="month-switcher">
              <button
                className="icon-btn"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                aria-label="Mes anterior"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="month-label">{formatMonthLabel(selectedMonth)}</span>
              <button
                className="icon-btn"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                aria-label="Mes siguiente"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <select
              className="currency-select"
              value={state.currency}
              onChange={(e) => store.setCurrency(e.target.value as CurrencyCode)}
              aria-label="Moneda"
            >
              <option value="ARS">ARS $</option>
              <option value="USD">USD US$</option>
              <option value="EUR">EUR €</option>
            </select>

            <button
              className="icon-btn"
              onClick={store.toggleTheme}
              title={state.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label="Cambiar tema"
            >
              {state.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button className="btn btn-primary" onClick={openNewTx}>
              <Plus size={16} /> Nuevo movimiento
            </button>
          </div>
        </header>

        <main className="content">
          {activeTab === 'dashboard' && (
            <DashboardView
              currency={state.currency}
              selectedMonth={selectedMonth}
              onSelectMonth={setSelectedMonth}
              totalNetWorth={store.totalNetWorth}
              monthSummary={store.monthSummary}
              lastSixMonthsSeries={store.lastSixMonthsSeries}
              expensesByCategory={store.expensesByCategory}
              monthTransactions={store.monthTransactions}
              accounts={state.accounts}
              budgets={state.budgets}
              goals={state.goals}
              onNavigate={setActiveTab}
              onEditTransaction={openEditTx}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              transactions={state.transactions}
              accounts={state.accounts}
              currency={state.currency}
              selectedMonth={selectedMonth}
              onEdit={openEditTx}
              onDelete={store.deleteTransaction}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsView
              budgets={state.budgets}
              expensesByCategory={store.expensesByCategory}
              currency={state.currency}
              onSetBudget={store.setBudget}
              onDeleteBudget={store.deleteBudget}
            />
          )}

          {activeTab === 'goals' && (
            <GoalsView
              goals={state.goals}
              currency={state.currency}
              onAddGoal={store.addGoal}
              onContribute={store.contributeToGoal}
              onDeleteGoal={store.deleteGoal}
            />
          )}

          {activeTab === 'accounts' && (
            <AccountsView
              accounts={state.accounts}
              accountBalances={store.accountBalances}
              currency={state.currency}
              fullState={state}
              onAddAccount={store.addAccount}
              onDeleteAccount={store.deleteAccount}
              onImportState={store.importState}
              onResetToSample={store.resetToSample}
              onClearAll={store.clearAllData}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              className={`mobile-nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Add/Edit Transaction Modal */}
      <TransactionModal
        open={modalOpen}
        initialTx={editingTx}
        accounts={state.accounts}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTx}
        onDelete={store.deleteTransaction}
      />
    </div>
  )
}
