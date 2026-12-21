import { CategoryId, ExpenseCategoryId, IncomeCategoryId, TransactionType } from '../types/finance'

export interface CategoryMeta {
  id: CategoryId
  label: string
  type: TransactionType
  color: string
  icon: string
}

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  { id: 'alimentacion', label: 'Alimentación', type: 'expense', color: '#f97316', icon: 'Utensils' },
  { id: 'vivienda', label: 'Vivienda', type: 'expense', color: '#6366f1', icon: 'Home' },
  { id: 'transporte', label: 'Transporte', type: 'expense', color: '#0ea5e9', icon: 'Car' },
  { id: 'servicios', label: 'Servicios', type: 'expense', color: '#eab308', icon: 'Zap' },
  { id: 'entretenimiento', label: 'Salidas y ocio', type: 'expense', color: '#ec4899', icon: 'Sparkles' },
  { id: 'salud', label: 'Salud', type: 'expense', color: '#14b8a6', icon: 'HeartPulse' },
  { id: 'compras', label: 'Compras', type: 'expense', color: '#a855f7', icon: 'ShoppingBag' },
  { id: 'educacion', label: 'Educación', type: 'expense', color: '#3b82f6', icon: 'GraduationCap' },
  { id: 'suscripciones', label: 'Suscripciones', type: 'expense', color: '#f43f5e', icon: 'Repeat' },
  { id: 'otros_gastos', label: 'Otros gastos', type: 'expense', color: '#64748b', icon: 'MoreHorizontal' },
]

export const INCOME_CATEGORIES: CategoryMeta[] = [
  { id: 'salario', label: 'Sueldo', type: 'income', color: '#10b981', icon: 'Briefcase' },
  { id: 'freelance', label: 'Freelance', type: 'income', color: '#06b6d4', icon: 'Laptop' },
  { id: 'inversiones', label: 'Inversiones', type: 'income', color: '#22c55e', icon: 'TrendingUp' },
  { id: 'reembolso', label: 'Reembolso', type: 'income', color: '#84cc16', icon: 'RotateCcw' },
  { id: 'otros_ingresos', label: 'Otros ingresos', type: 'income', color: '#14b8a6', icon: 'PlusCircle' },
]

export const ALL_CATEGORIES: CategoryMeta[] = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = ALL_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat
    return acc
  },
  {} as Record<CategoryId, CategoryMeta>,
)

export function getCategoriesByType(type: TransactionType): CategoryMeta[] {
  return type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES
}

export function isExpenseCategory(id: CategoryId): id is ExpenseCategoryId {
  return CATEGORY_MAP[id]?.type === 'expense'
}

export function isIncomeCategory(id: CategoryId): id is IncomeCategoryId {
  return CATEGORY_MAP[id]?.type === 'income'
}
