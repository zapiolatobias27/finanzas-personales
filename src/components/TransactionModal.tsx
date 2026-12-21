import { useState, useEffect, FormEvent } from 'react'
import { Trash2, X } from 'lucide-react'
import { Account, CategoryId, Transaction, TransactionType } from '../types/finance'
import { getCategoriesByType } from '../data/categories'
import { getTodayISO } from '../utils/format'

interface TransactionModalProps {
  open: boolean
  initialTx: Transaction | null
  accounts: Account[]
  onClose: () => void
  onSave: (tx: Omit<Transaction, 'id'>, editId?: string) => void
  onDelete?: (id: string) => void
}

export function TransactionModal({
  open,
  initialTx,
  accounts,
  onClose,
  onSave,
  onDelete,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState<CategoryId>('alimentacion')
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')
  const [date, setDate] = useState(getTodayISO())
  const [notes, setNotes] = useState('')
  const [recurring, setRecurring] = useState(false)

  useEffect(() => {
    if (!open) return
    if (initialTx) {
      setType(initialTx.type)
      setAmount(String(initialTx.amount))
      setDescription(initialTx.description)
      setCategoryId(initialTx.categoryId)
      setAccountId(initialTx.accountId)
      setDate(initialTx.date)
      setNotes(initialTx.notes ?? '')
      setRecurring(Boolean(initialTx.recurring))
    } else {
      setType('expense')
      setAmount('')
      setDescription('')
      setCategoryId('alimentacion')
      setAccountId(accounts[0]?.id ?? '')
      setDate(getTodayISO())
      setNotes('')
      setRecurring(false)
    }
  }, [open, initialTx, accounts])

  if (!open) return null

  const categories = getCategoriesByType(type)

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType)
    const nextCats = getCategoriesByType(nextType)
    if (!nextCats.some((c) => c.id === categoryId)) {
      setCategoryId(nextCats[0].id)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const num = Number(amount)
    if (!num || num <= 0 || !description.trim()) return

    onSave(
      {
        type,
        amount: num,
        description: description.trim(),
        categoryId,
        accountId: accountId || accounts[0]?.id || 'acc-bank',
        date,
        notes: notes.trim() || undefined,
        recurring,
      },
      initialTx?.id,
    )
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {initialTx ? 'Editar movimiento' : 'Nuevo movimiento'}
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${type === 'expense' ? 'active-expense' : ''}`}
              onClick={() => handleTypeChange('expense')}
            >
              Gasto
            </button>
            <button
              type="button"
              className={`segmented-btn ${type === 'income' ? 'active-income' : ''}`}
              onClick={() => handleTypeChange('income')}
            >
              Ingreso
            </button>
          </div>

          <div className="form-row-2">
            <label className="field">
              <span className="field-label">Monto</span>
              <input
                type="number"
                className="input"
                min="0.01"
                step="any"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                autoFocus
              />
            </label>

            <label className="field">
              <span className="field-label">Fecha</span>
              <input
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">Descripción</span>
            <input
              type="text"
              className="input"
              placeholder={type === 'expense' ? 'Ej: Supermercado, Alquiler, Café...' : 'Ej: Sueldo, Proyecto freelance...'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </label>

          <div className="form-row-2">
            <label className="field">
              <span className="field-label">Categoría</span>
              <select
                className="select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value as CategoryId)}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">Cuenta / Medio</span>
              <select
                className="select"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field-label">Notas (opcional)</span>
            <input
              type="text"
              className="input"
              placeholder="Algún detalle adicional..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={recurring}
              onChange={(e) => setRecurring(e.target.checked)}
            />
            Marcar como movimiento recurrente mensual
          </label>

          <div className="modal-footer" style={{ justifyContent: initialTx ? 'space-between' : 'flex-end' }}>
            {initialTx && onDelete && (
              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={() => {
                  onDelete(initialTx.id)
                  onClose()
                }}
              >
                <Trash2 size={15} /> Eliminar
              </button>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                {initialTx ? 'Guardar cambios' : 'Registrar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
