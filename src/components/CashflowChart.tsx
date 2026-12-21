import { useState } from 'react'
import { CurrencyCode } from '../types/finance'
import { formatMoney, formatMonthLabel } from '../utils/format'

interface SeriesPoint {
  monthKey: string
  income: number
  expense: number
  net: number
}

interface CashflowChartProps {
  data: SeriesPoint[]
  currency: CurrencyCode
  selectedMonth: string
  onSelectMonth: (monthKey: string) => void
}

export function CashflowChart({
  data,
  currency,
  selectedMonth,
  onSelectMonth,
}: CashflowChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.income, d.expense]),
  )

  const chartHeight = 200
  const chartWidth = 540
  const padLeft = 56
  const padRight = 16
  const padTop = 14
  const padBottom = 30
  const innerH = chartHeight - padTop - padBottom
  const innerW = chartWidth - padLeft - padRight
  const groupW = innerW / data.length
  const barW = Math.min(22, groupW * 0.28)
  const barGap = 5

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null

  return (
    <div className="chart-wrap">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
          minHeight: 24,
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div className="chart-legend">
          <span>
            <span className="legend-dot" style={{ background: '#10b981' }} />
            Ingresos
          </span>
          <span>
            <span className="legend-dot" style={{ background: '#f43f5e' }} />
            Gastos
          </span>
        </div>

        {activePoint ? (
          <div
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
              display: 'flex',
              gap: 12,
              background: 'var(--bg-input)',
              padding: '4px 10px',
              borderRadius: 8,
              border: '1px solid var(--border)',
            }}
          >
            <strong style={{ color: 'var(--text)' }}>
              {formatMonthLabel(activePoint.monthKey)}
            </strong>
            <span style={{ color: '#10b981' }}>
              +{formatMoney(activePoint.income, currency)}
            </span>
            <span style={{ color: '#f43f5e' }}>
              -{formatMoney(activePoint.expense, currency)}
            </span>
          </div>
        ) : (
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            Hacé clic en un mes para inspeccionarlo
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
      >
        {gridLines.map((ratio) => {
          const y = padTop + innerH * (1 - ratio)
          const val = maxVal * ratio
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                x2={chartWidth - padRight}
                y1={y}
                y2={y}
                stroke="var(--border)"
                strokeDasharray={ratio === 0 ? undefined : '3 4'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fill="var(--text-muted)"
                fontSize="10.5"
              >
                {formatMoney(val, currency, true)}
              </text>
            </g>
          )
        })}

        {data.map((d, idx) => {
          const centerX = padLeft + idx * groupW + groupW / 2
          const incomeH = (d.income / maxVal) * innerH
          const expenseH = (d.expense / maxVal) * innerH
          const isSelected = d.monthKey === selectedMonth
          const isHovered = hoveredIndex === idx

          return (
            <g
              key={d.monthKey}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => onSelectMonth(d.monthKey)}
            >
              <rect
                x={padLeft + idx * groupW + 4}
                y={padTop}
                width={groupW - 8}
                height={innerH}
                rx={10}
                fill={
                  isHovered || isSelected
                    ? 'rgba(148, 163, 184, 0.08)'
                    : 'transparent'
                }
              />

              {/* Income bar */}
              <rect
                x={centerX - barW - barGap / 2}
                y={padTop + innerH - Math.max(2, incomeH)}
                width={barW}
                height={Math.max(2, incomeH)}
                rx={5}
                fill="#10b981"
                opacity={hoveredIndex === null || isHovered ? 0.95 : 0.45}
              />

              {/* Expense bar */}
              <rect
                x={centerX + barGap / 2}
                y={padTop + innerH - Math.max(2, expenseH)}
                width={barW}
                height={Math.max(2, expenseH)}
                rx={5}
                fill="#f43f5e"
                opacity={hoveredIndex === null || isHovered ? 0.9 : 0.45}
              />

              <text
                x={centerX}
                y={chartHeight - 8}
                textAnchor="middle"
                fill={isSelected ? 'var(--text)' : 'var(--text-muted)'}
                fontWeight={isSelected ? 700 : 500}
                fontSize="11.5"
              >
                {formatMonthLabel(d.monthKey, true)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
