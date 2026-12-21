import { ChangeEvent, FormEvent, useRef, useState } from 'react'
import {
  Banknote,
  CreditCard,
  Download,
  Landmark,
  PiggyBank,
  Plus,
  RotateCcw,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react'
import { Account, AccountType, CurrencyCode, FinanceState } from '../types/finance'
import { downloadJSON, formatMoney, getTodayISO } from '../utils/format'

const ACCOUNT_TYPE_META: Record<AccountType, { label: string; icon: typeof Landmark }> = {
  bank: { label: 'Banco / Débito', icon: Landmark },
  wallet: { label: 'Billetera virtual', icon: Smartphone },
  cash: { label: 'Efectivo', icon: Banknote },
  credit: { label: 'Tarjeta de crédito', icon: CreditCard },
  savings: { label: 'Ahorro / Inversión', icon: PiggyBank },
}

const COLORS = ['#3b82f6', '#0ea5e9', '#10b981', '#a855f7', '#f59e0b', '#f43f5e']

interface AccountsViewProps {
  accounts: Account[]
  accountBalances: Record<string, number>
  currency: CurrencyCode
  fullState: FinanceState
  onAddAccount: (acc: Omit<Account, 'id'>) => void
  onDeleteAccount: (id: string) => void
  onImportState: (state: FinanceState) => void
  onResetToSample: () => void
  onClearAll: () => void
}

export function AccountsView({
  accounts,
  accountBalances,
  currency,
  fullState,
  onAddAccount,
  onDeleteAccount,
  onImportState,
  onResetToSample,
  onClearAll,
}: AccountsViewProps) {
  const [name, setName] = useState('')
  const [type, setType] = useState<AccountType>('bank')
  const [initialBalance, setInitialBalance] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onAddAccount({
      name: name.trim(),
      type,
      initialBalance: Number(initialBalance) || 0,
      color,
    })
    setName('')
    setInitialBalance('')
  }

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as FinanceState
        if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.accounts)) {
          onImportState(parsed)
          setStatusMsg('Backup restaurado correctamente.')
        } else {
          setStatusMsg('El archivo JSON no tiene un formato válido.')
        }
      } catch {
        setStatusMsg('No se pudo leer el archivo JSON.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Accounts cards */}
      <div className="cards-grid-3">
        {accounts.map((acc) => {
          const meta = ACCOUNT_TYPE_META[acc.type]
          const Icon = meta.icon
          const balance = accountBalances[acc.id] ?? acc.initialBalance
          return (
            <div key={acc.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    className="tx-icon"
                    style={{ background: `${acc.color}22`, color: acc.color }}
                  >
                    <Icon size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{acc.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{meta.label}</div>
                  </div>
                </div>
                {accounts.length > 1 && (
                  <button
                    className="icon-btn"
                    onClick={() => onDeleteAccount(acc.id)}
                    style={{ color: 'var(--danger)' }}
                    title="Eliminar cuenta"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Saldo actual</div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: balance < 0 ? 'var(--danger)' : 'var(--text)',
                    marginTop: 2,
                  }}
                >
                  {formatMoney(balance, currency)}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                  Saldo inicial: {formatMoney(acc.initialBalance, currency)}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add account */}
      <form className="card" onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card-title">Agregar nueva cuenta o billetera</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          <label className="field">
            <span className="field-label">Nombre</span>
            <input
              type="text"
              className="input"
              placeholder="Ej: Banco Galicia, Ualá, Dólares..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Tipo</span>
            <select
              className="select"
              value={type}
              onChange={(e) => setType(e.target.value as AccountType)}
            >
              {Object.entries(ACCOUNT_TYPE_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Saldo inicial</span>
            <input
              type="number"
              className="input"
              placeholder="0"
              step="any"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
            />
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="field-label">Color:</span>
            {COLORS.map((c) => (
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
              />
            ))}
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> Agregar cuenta
          </button>
        </div>
      </form>

      {/* Data & Backup */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <h2 className="card-title">Datos y respaldo local</h2>
          <p className="card-subtitle">
            Tus finanzas se guardan automáticamente en este navegador. Podés exportar un backup JSON o empezar de cero cuando quieras.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={() => downloadJSON(fullState, `clarity-backup-${getTodayISO()}.json`)}
          >
            <Download size={15} /> Descargar backup JSON
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={15} /> Restaurar backup JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImport}
          />

          <button
            className="btn btn-secondary"
            onClick={() => {
              onResetToSample()
              setStatusMsg('Se cargaron datos de ejemplo.')
            }}
          >
            <RotateCcw size={15} /> Cargar datos de ejemplo
          </button>

          <button
            className="btn btn-danger-ghost"
            onClick={() => {
              if (window.confirm('¿Querés borrar todos los movimientos, presupuestos y metas para empezar de cero?')) {
                onClearAll()
                setStatusMsg('Datos limpiados. ¡Listo para cargar tus finanzas reales!')
              }
            }}
          >
            <Trash2 size={15} /> Empezar de cero
          </button>
        </div>

        {statusMsg && (
          <div style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 500 }}>
            {statusMsg}
          </div>
        )}
      </div>
    </div>
  )
}
