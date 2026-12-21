import { useState } from 'react'
import { CurrencyCode, ExpenseCategoryId } from '../types/finance'
import { CATEGORY_MAP } from '../data/categories'
import { formatMoney } from '../utils/format'

interface Slice {
  categoryId: ExpenseCategoryId
  amount: number
}

interface CategoryDonutProps {
  items: Slice[]
  currency: CurrencyCode
}

export function CategoryDonut({ items, currency }: CategoryDonutProps) {
  const [activeCat, setActiveCat] = useState<string | null>(null)
  const total = items.reduce((acc, it) => acc + it.amount, 0)

  if (total === 0) {
    return (
      <div className="empty-state" style={{ padding: '28px 12px' }}>
        <div className="empty-state-title">Sin gastos este mes</div>
        <div style={{ fontSize: 13 }}>
          Agregá un gasto para ver el desglose por categoría.
        </div>
      </div>
    )
  }

  const radius = 64
  const strokeWidth = 22
  const circumference = 2 * Math.PI * radius
  let cumulative = 0

  const topItems = items.slice(0, 5)
  const activeItem = activeCat
    ? items.find((it) => it.categoryId === activeCat)
    : null

  return (
    <div className="donut-layout">
      <div className="donut-svg-wrap">
        <svg viewBox="0 0 168 168" width="168" height="168">
          <circle
            cx="84"
            cy="84"
            r={radius}
            fill="none"
            stroke="var(--bg-input)"
            strokeWidth={strokeWidth}
          />
          {items.map((item) => {
            const pct = item.amount / total
            const dash = pct * circumference
            const offset = -cumulative * circumference
            cumulative += pct
            const cat = CATEGORY_MAP[item.categoryId]
            const isHighlighted = !activeCat || activeCat === item.categoryId

            return (
              <circle
                key={item.categoryId}
                cx="84"
                cy="84"
                r={radius}
                fill="none"
                stroke={cat?.color ?? '#64748b'}
                strokeWidth={activeCat === item.categoryId ? strokeWidth + 3 : strokeWidth}
                strokeDasharray={`${Math.max(0, dash - 2)} ${circumference}`}
                strokeDashoffset={offset}
                transform="rotate(-90 84 84)"
                opacity={isHighlighted ? 1 : 0.28}
                style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                onMouseEnter={() => setActiveCat(item.categoryId)}
                onMouseLeave={() => setActiveCat(null)}
              />
            )
          })}
        </svg>

        <div className="donut-center">
          <span className="donut-center-label">
            {activeItem ? CATEGORY_MAP[activeItem.categoryId]?.label : 'Total gastos'}
          </span>
          <span className="donut-center-val">
            {formatMoney(activeItem ? activeItem.amount : total, currency, true)}
          </span>
        </div>
      </div>

      <div className="donut-list">
        {topItems.map((item) => {
          const cat = CATEGORY_MAP[item.categoryId]
          const pct = Math.round((item.amount / total) * 100)
          return (
            <div
              key={item.categoryId}
              className={`donut-row ${activeCat === item.categoryId ? 'active' : ''}`}
              onMouseEnter={() => setActiveCat(item.categoryId)}
              onMouseLeave={() => setActiveCat(null)}
            >
              <div className="donut-row-left">
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 99,
                    background: cat?.color ?? '#64748b',
                    flexShrink: 0,
                  }}
                />
                <span className="donut-row-name">{cat?.label ?? item.categoryId}</span>
              </div>
              <div className="donut-row-right">
                <div className="donut-row-amount">
                  {formatMoney(item.amount, currency)}
                </div>
                <div className="donut-row-pct">{pct}%</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
