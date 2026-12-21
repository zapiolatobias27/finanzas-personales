import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Account,
  Budget,
  CurrencyCode,
  ExpenseCategoryId,
  FinanceState,
  SavingsGoal,
  Transaction,
} from '../types/finance'
import { createEmptyState, createSeedState } from '../data/seedData'
import { shiftMonthKey } from '../utils/format'

const STORAGE_KEY = 'clarity_finance_state_v1'

function loadInitialState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as FinanceState
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.accounts)) {
        return parsed
      }
    }
  } catch {
    // fallback to seed
  }
  return createSeedState()
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function useFinanceStore(selectedMonth: string) {
  const [state, setState] = useState<FinanceState>(loadInitialState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage quota issues
    }
  }, [state])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme)
  }, [state.theme])

  // Transactions CRUD
  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    setState((prev) => ({
      ...prev,
      transactions: [{ ...tx, id: generateId('tx') }, ...prev.transactions],
    }))
  }, [])

  const updateTransaction = useCallback((id: string, patch: Partial<Omit<Transaction, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }))
  }, [])

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }))
  }, [])

  // Accounts CRUD
  const addAccount = useCallback((acc: Omit<Account, 'id'>) => {
    setState((prev) => ({
      ...prev,
      accounts: [...prev.accounts, { ...acc, id: generateId('acc') }],
    }))
  }, [])

  const updateAccount = useCallback((id: string, patch: Partial<Omit<Account, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }))
  }, [])

  const deleteAccount = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((a) => a.id !== id),
    }))
  }, [])

  // Budgets CRUD
  const setBudget = useCallback((categoryId: ExpenseCategoryId, limit: number) => {
    setState((prev) => {
      const exists = prev.budgets.some((b) => b.categoryId === categoryId)
      const budgets: Budget[] = exists
        ? prev.budgets.map((b) => (b.categoryId === categoryId ? { ...b, limit } : b))
        : [...prev.budgets, { categoryId, limit }]
      return { ...prev, budgets }
    })
  }, [])

  const deleteBudget = useCallback((categoryId: ExpenseCategoryId) => {
    setState((prev) => ({
      ...prev,
      budgets: prev.budgets.filter((b) => b.categoryId !== categoryId),
    }))
  }, [])

  // Goals CRUD
  const addGoal = useCallback((goal: Omit<SavingsGoal, 'id'>) => {
    setState((prev) => ({
      ...prev,
      goals: [...prev.goals, { ...goal, id: generateId('goal') }],
    }))
  }, [])

  const updateGoal = useCallback((id: string, patch: Partial<Omit<SavingsGoal, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }))
  }, [])

  const contributeToGoal = useCallback((id: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id ? { ...g, currentAmount: Math.max(0, g.currentAmount + amount) } : g,
      ),
    }))
  }, [])

  const deleteGoal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }))
  }, [])

  // Settings & Data Management
  const setCurrency = useCallback((currency: CurrencyCode) => {
    setState((prev) => ({ ...prev, currency }))
  }, [])

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
  }, [])

  const importState = useCallback((next: FinanceState) => {
    setState(next)
  }, [])

  const resetToSample = useCallback(() => {
    setState((prev) => ({ ...createSeedState(), theme: prev.theme, currency: prev.currency }))
  }, [])

  const clearAllData = useCallback(() => {
    setState((prev) => createEmptyState(prev.currency, prev.theme))
  }, [])

  // Derived metrics
  const accountBalances = useMemo(() => {
    const map: Record<string, number> = {}
    for (const acc of state.accounts) {
      map[acc.id] = acc.initialBalance
    }
    for (const tx of state.transactions) {
      if (map[tx.accountId] !== undefined) {
        map[tx.accountId] += tx.type === 'income' ? tx.amount : -tx.amount
      }
    }
    return map
  }, [state.accounts, state.transactions])

  const totalNetWorth = useMemo(
    () => Object.values(accountBalances).reduce((sum, val) => sum + val, 0),
    [accountBalances],
  )

  const monthTransactions = useMemo(
    () =>
      state.transactions
        .filter((tx) => tx.date.startsWith(selectedMonth))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.transactions, selectedMonth],
  )

  const prevMonthKey = useMemo(() => shiftMonthKey(selectedMonth, -1), [selectedMonth])

  const monthSummary = useMemo(() => {
    let income = 0
    let expense = 0
    for (const tx of monthTransactions) {
      if (tx.type === 'income') income += tx.amount
      else expense += tx.amount
    }

    let prevIncome = 0
    let prevExpense = 0
    for (const tx of state.transactions) {
      if (tx.date.startsWith(prevMonthKey)) {
        if (tx.type === 'income') prevIncome += tx.amount
        else prevExpense += tx.amount
      }
    }

    const net = income - expense
    const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0
    const incomeDelta = prevIncome > 0 ? Math.round(((income - prevIncome) / prevIncome) * 100) : null
    const expenseDelta = prevExpense > 0 ? Math.round(((expense - prevExpense) / prevExpense) * 100) : null

    return { income, expense, net, savingsRate, incomeDelta, expenseDelta }
  }, [monthTransactions, state.transactions, prevMonthKey])

  const expensesByCategory = useMemo(() => {
    const totals: Record<string, number> = {}
    for (const tx of monthTransactions) {
      if (tx.type === 'expense') {
        totals[tx.categoryId] = (totals[tx.categoryId] ?? 0) + tx.amount
      }
    }
    return Object.entries(totals)
      .map(([categoryId, amount]) => ({ categoryId: categoryId as ExpenseCategoryId, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [monthTransactions])

  const lastSixMonthsSeries = useMemo(() => {
    const keys: string[] = []
    for (let i = 5; i >= 0; i--) {
      keys.push(shiftMonthKey(selectedMonth, -i))
    }
    return keys.map((key) => {
      let income = 0
      let expense = 0
      for (const tx of state.transactions) {
        if (tx.date.startsWith(key)) {
          if (tx.type === 'income') income += tx.amount
          else expense += tx.amount
        }
      }
      return { monthKey: key, income, expense, net: income - expense }
    })
  }, [state.transactions, selectedMonth])

  return {
    state,
    accountBalances,
    totalNetWorth,
    monthTransactions,
    monthSummary,
    expensesByCategory,
    lastSixMonthsSeries,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addAccount,
    updateAccount,
    deleteAccount,
    setBudget,
    deleteBudget,
    addGoal,
    updateGoal,
    contributeToGoal,
    deleteGoal,
    setCurrency,
    toggleTheme,
    importState,
    resetToSample,
    clearAllData,
  }
}
