export type CurrencyCode = 'ARS' | 'USD' | 'EUR'

export type TransactionType = 'income' | 'expense'

export type ExpenseCategoryId =
  | 'alimentacion'
  | 'vivienda'
  | 'transporte'
  | 'servicios'
  | 'entretenimiento'
  | 'salud'
  | 'compras'
  | 'educacion'
  | 'suscripciones'
  | 'otros_gastos'

export type IncomeCategoryId =
  | 'salario'
  | 'freelance'
  | 'inversiones'
  | 'reembolso'
  | 'otros_ingresos'

export type CategoryId = ExpenseCategoryId | IncomeCategoryId

export type AccountType = 'cash' | 'bank' | 'wallet' | 'credit' | 'savings'

export interface Account {
  id: string
  name: string
  type: AccountType
  initialBalance: number
  color: string
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  description: string
  categoryId: CategoryId
  accountId: string
  date: string // YYYY-MM-DD
  notes?: string
  recurring?: boolean
}

export interface Budget {
  categoryId: ExpenseCategoryId
  limit: number
}

export interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: string // YYYY-MM-DD
  color: string
}

export interface FinanceState {
  currency: CurrencyCode
  theme: 'dark' | 'light'
  transactions: Transaction[]
  accounts: Account[]
  budgets: Budget[]
  goals: SavingsGoal[]
}

export type ActiveTab =
  | 'dashboard'
  | 'transactions'
  | 'budgets'
  | 'goals'
  | 'accounts'
