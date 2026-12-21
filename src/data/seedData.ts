import { FinanceState, Transaction } from '../types/finance'

function formatDateOffset(monthsAgo: number, day: number): string {
  const now = new Date()
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1)
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  const clampedDay = Math.min(day, maxDay)
  const yyyy = target.getFullYear()
  const mm = String(target.getMonth() + 1).padStart(2, '0')
  const dd = String(clampedDay).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function futureDate(monthsAhead: number): string {
  const now = new Date()
  const target = new Date(now.getFullYear(), now.getMonth() + monthsAhead, 15)
  const yyyy = target.getFullYear()
  const mm = String(target.getMonth() + 1).padStart(2, '0')
  const dd = String(target.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function createSeedState(): FinanceState {
  const accounts = [
    { id: 'acc-bank', name: 'Cuenta Bancaria', type: 'bank' as const, initialBalance: 420000, color: '#3b82f6' },
    { id: 'acc-mp', name: 'Mercado Pago', type: 'wallet' as const, initialBalance: 165000, color: '#0ea5e9' },
    { id: 'acc-cash', name: 'Efectivo', type: 'cash' as const, initialBalance: 48000, color: '#10b981' },
    { id: 'acc-credit', name: 'Tarjeta de Crédito', type: 'credit' as const, initialBalance: 0, color: '#a855f7' },
    { id: 'acc-savings', name: 'Fondo Reserva', type: 'savings' as const, initialBalance: 950000, color: '#f59e0b' },
  ]

  const transactions: Transaction[] = [
    // Mes actual
    { id: 'tx-1', type: 'income', amount: 1450000, description: 'Sueldo mensual', categoryId: 'salario', accountId: 'acc-bank', date: formatDateOffset(0, 1), recurring: true },
    { id: 'tx-2', type: 'expense', amount: 390000, description: 'Alquiler departamento', categoryId: 'vivienda', accountId: 'acc-bank', date: formatDateOffset(0, 2), recurring: true },
    { id: 'tx-3', type: 'expense', amount: 68500, description: 'Supermercado semanal', categoryId: 'alimentacion', accountId: 'acc-mp', date: formatDateOffset(0, 4) },
    { id: 'tx-4', type: 'expense', amount: 52000, description: 'Luz, gas e internet', categoryId: 'servicios', accountId: 'acc-bank', date: formatDateOffset(0, 5), recurring: true },
    { id: 'tx-5', type: 'income', amount: 280000, description: 'Proyecto freelance web', categoryId: 'freelance', accountId: 'acc-mp', date: formatDateOffset(0, 7) },
    { id: 'tx-6', type: 'expense', amount: 24500, description: 'Carga SUBE y nafta', categoryId: 'transporte', accountId: 'acc-mp', date: formatDateOffset(0, 8) },
    { id: 'tx-7', type: 'expense', amount: 34000, description: 'Cena con amigos', categoryId: 'entretenimiento', accountId: 'acc-credit', date: formatDateOffset(0, 10) },
    { id: 'tx-8', type: 'expense', amount: 18900, description: 'Spotify, Netflix y nube', categoryId: 'suscripciones', accountId: 'acc-credit', date: formatDateOffset(0, 11), recurring: true },
    { id: 'tx-9', type: 'expense', amount: 74200, description: 'Compra mayorista y verdulería', categoryId: 'alimentacion', accountId: 'acc-mp', date: formatDateOffset(0, 13) },
    { id: 'tx-10', type: 'expense', amount: 42000, description: 'Gimnasio y farmacia', categoryId: 'salud', accountId: 'acc-bank', date: formatDateOffset(0, 14), recurring: true },
    { id: 'tx-11', type: 'income', amount: 64000, description: 'Rendimientos plazo / FCI', categoryId: 'inversiones', accountId: 'acc-savings', date: formatDateOffset(0, 15) },
    { id: 'tx-12', type: 'expense', amount: 89000, description: 'Zapatillas running', categoryId: 'compras', accountId: 'acc-credit', date: formatDateOffset(0, 16) },
    { id: 'tx-13', type: 'expense', amount: 31500, description: 'Café y almuerzos oficina', categoryId: 'alimentacion', accountId: 'acc-cash', date: formatDateOffset(0, 18) },
    { id: 'tx-14', type: 'expense', amount: 45000, description: 'Curso online de finanzas', categoryId: 'educacion', accountId: 'acc-credit', date: formatDateOffset(0, 19) },

    // Hace 1 mes
    { id: 'tx-m1-1', type: 'income', amount: 1420000, description: 'Sueldo mensual', categoryId: 'salario', accountId: 'acc-bank', date: formatDateOffset(1, 1), recurring: true },
    { id: 'tx-m1-2', type: 'income', amount: 195000, description: 'Consultoría puntual', categoryId: 'freelance', accountId: 'acc-mp', date: formatDateOffset(1, 12) },
    { id: 'tx-m1-3', type: 'expense', amount: 380000, description: 'Alquiler departamento', categoryId: 'vivienda', accountId: 'acc-bank', date: formatDateOffset(1, 2), recurring: true },
    { id: 'tx-m1-4', type: 'expense', amount: 215000, description: 'Supermercado del mes', categoryId: 'alimentacion', accountId: 'acc-mp', date: formatDateOffset(1, 9) },
    { id: 'tx-m1-5', type: 'expense', amount: 49500, description: 'Servicios del hogar', categoryId: 'servicios', accountId: 'acc-bank', date: formatDateOffset(1, 6), recurring: true },
    { id: 'tx-m1-6', type: 'expense', amount: 78000, description: 'Salidas y recital', categoryId: 'entretenimiento', accountId: 'acc-credit', date: formatDateOffset(1, 17) },
    { id: 'tx-m1-7', type: 'expense', amount: 52000, description: 'Transporte y Uber', categoryId: 'transporte', accountId: 'acc-mp', date: formatDateOffset(1, 21) },
    { id: 'tx-m1-8', type: 'expense', amount: 112000, description: 'Indumentaria', categoryId: 'compras', accountId: 'acc-credit', date: formatDateOffset(1, 24) },

    // Hace 2 meses
    { id: 'tx-m2-1', type: 'income', amount: 1380000, description: 'Sueldo mensual', categoryId: 'salario', accountId: 'acc-bank', date: formatDateOffset(2, 1), recurring: true },
    { id: 'tx-m2-2', type: 'income', amount: 58000, description: 'Dividendos / FCI', categoryId: 'inversiones', accountId: 'acc-savings', date: formatDateOffset(2, 15) },
    { id: 'tx-m2-3', type: 'expense', amount: 380000, description: 'Alquiler departamento', categoryId: 'vivienda', accountId: 'acc-bank', date: formatDateOffset(2, 3), recurring: true },
    { id: 'tx-m2-4', type: 'expense', amount: 198000, description: 'Alimentación mensual', categoryId: 'alimentacion', accountId: 'acc-mp', date: formatDateOffset(2, 14) },
    { id: 'tx-m2-5', type: 'expense', amount: 95000, description: 'Salud y odontología', categoryId: 'salud', accountId: 'acc-bank', date: formatDateOffset(2, 18) },
    { id: 'tx-m2-6', type: 'expense', amount: 64000, description: 'Servicios y suscripciones', categoryId: 'servicios', accountId: 'acc-bank', date: formatDateOffset(2, 7) },
    { id: 'tx-m2-7', type: 'expense', amount: 88000, description: 'Escapada fin de semana', categoryId: 'entretenimiento', accountId: 'acc-credit', date: formatDateOffset(2, 22) },

    // Hace 3 meses
    { id: 'tx-m3-1', type: 'income', amount: 1350000, description: 'Sueldo mensual', categoryId: 'salario', accountId: 'acc-bank', date: formatDateOffset(3, 1), recurring: true },
    { id: 'tx-m3-2', type: 'income', amount: 310000, description: 'Diseño de app cliente', categoryId: 'freelance', accountId: 'acc-mp', date: formatDateOffset(3, 19) },
    { id: 'tx-m3-3', type: 'expense', amount: 365000, description: 'Alquiler departamento', categoryId: 'vivienda', accountId: 'acc-bank', date: formatDateOffset(3, 2) },
    { id: 'tx-m3-4', type: 'expense', amount: 225000, description: 'Supermercado y salidas', categoryId: 'alimentacion', accountId: 'acc-mp', date: formatDateOffset(3, 12) },
    { id: 'tx-m3-5', type: 'expense', amount: 185000, description: 'Monitor para escritorio', categoryId: 'compras', accountId: 'acc-credit', date: formatDateOffset(3, 16) },
    { id: 'tx-m3-6', type: 'expense', amount: 58000, description: 'Servicios y transporte', categoryId: 'servicios', accountId: 'acc-bank', date: formatDateOffset(3, 8) },

    // Hace 4 meses
    { id: 'tx-m4-1', type: 'income', amount: 1320000, description: 'Sueldo mensual', categoryId: 'salario', accountId: 'acc-bank', date: formatDateOffset(4, 1) },
    { id: 'tx-m4-2', type: 'expense', amount: 365000, description: 'Alquiler departamento', categoryId: 'vivienda', accountId: 'acc-bank', date: formatDateOffset(4, 2) },
    { id: 'tx-m4-3', type: 'expense', amount: 189000, description: 'Alimentación mensual', categoryId: 'alimentacion', accountId: 'acc-mp', date: formatDateOffset(4, 15) },
    { id: 'tx-m4-4', type: 'expense', amount: 120000, description: 'Salidas y viajes', categoryId: 'entretenimiento', accountId: 'acc-credit', date: formatDateOffset(4, 20) },
    { id: 'tx-m4-5', type: 'expense', amount: 72000, description: 'Servicios y salud', categoryId: 'servicios', accountId: 'acc-bank', date: formatDateOffset(4, 10) },

    // Hace 5 meses
    { id: 'tx-m5-1', type: 'income', amount: 1280000, description: 'Sueldo mensual', categoryId: 'salario', accountId: 'acc-bank', date: formatDateOffset(5, 1) },
    { id: 'tx-m5-2', type: 'income', amount: 140000, description: 'Proyecto freelance', categoryId: 'freelance', accountId: 'acc-mp', date: formatDateOffset(5, 14) },
    { id: 'tx-m5-3', type: 'expense', amount: 350000, description: 'Alquiler departamento', categoryId: 'vivienda', accountId: 'acc-bank', date: formatDateOffset(5, 2) },
    { id: 'tx-m5-4', type: 'expense', amount: 205000, description: 'Alimentación', categoryId: 'alimentacion', accountId: 'acc-mp', date: formatDateOffset(5, 11) },
    { id: 'tx-m5-5', type: 'expense', amount: 145000, description: 'Gastos varios y compras', categoryId: 'compras', accountId: 'acc-credit', date: formatDateOffset(5, 23) },
  ]

  const budgets = [
    { categoryId: 'alimentacion' as const, limit: 240000 },
    { categoryId: 'vivienda' as const, limit: 420000 },
    { categoryId: 'entretenimiento' as const, limit: 85000 },
    { categoryId: 'transporte' as const, limit: 60000 },
    { categoryId: 'servicios' as const, limit: 70000 },
    { categoryId: 'compras' as const, limit: 100000 },
    { categoryId: 'salud' as const, limit: 60000 },
    { categoryId: 'suscripciones' as const, limit: 25000 },
  ]

  const goals = [
    {
      id: 'goal-1',
      name: 'Fondo de emergencia (6 meses)',
      targetAmount: 3500000,
      currentAmount: 2150000,
      deadline: futureDate(8),
      color: '#10b981',
    },
    {
      id: 'goal-2',
      name: 'Viaje de vacaciones',
      targetAmount: 1800000,
      currentAmount: 920000,
      deadline: futureDate(5),
      color: '#0ea5e9',
    },
    {
      id: 'goal-3',
      name: 'Actualizar notebook',
      targetAmount: 1500000,
      currentAmount: 540000,
      deadline: futureDate(10),
      color: '#8b5cf6',
    },
  ]

  return {
    currency: 'ARS',
    theme: 'dark',
    transactions,
    accounts,
    budgets,
    goals,
  }
}

export function createEmptyState(currency: FinanceState['currency'] = 'ARS', theme: FinanceState['theme'] = 'dark'): FinanceState {
  return {
    currency,
    theme,
    transactions: [],
    accounts: [
      { id: 'acc-bank', name: 'Cuenta Bancaria', type: 'bank', initialBalance: 0, color: '#3b82f6' },
      { id: 'acc-cash', name: 'Efectivo', type: 'cash', initialBalance: 0, color: '#10b981' },
    ],
    budgets: [],
    goals: [],
  }
}
