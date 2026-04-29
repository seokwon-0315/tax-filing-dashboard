'use client'

import { cn } from '@/lib/utils'
import { ViewType, TaxType, TAX_TYPE_LABEL, User } from '@/lib/types'
import { LayoutList, Columns, Calendar, RotateCcw, Settings2 } from 'lucide-react'

interface ToolbarProps {
  view: ViewType
  onViewChange: (v: ViewType) => void
  taxType: 'all' | TaxType
  onTaxTypeChange: (v: 'all' | TaxType) => void
  assigneeId: string
  onAssigneeChange: (v: string) => void
  period: string
  onPeriodChange: (v: string) => void
  onReset: () => void
  users?: User[]
}

const VIEW_BUTTONS: { key: ViewType; label: string; icon: React.ReactNode }[] = [
  { key: 'table', label: '테이블', icon: <LayoutList size={15} /> },
  { key: 'kanban', label: '칸반', icon: <Columns size={15} /> },
  { key: 'calendar', label: '캘린더', icon: <Calendar size={15} /> },
]

const TAX_TYPES: ('all' | TaxType)[] = ['all', 'vat', 'withholding', 'income', 'corporate']

const PERIODS = ['2026-05', '2026-04', '2026-03', '2026-02', '2026-01', '2025-12', '2025-11']

export default function Toolbar({
  view, onViewChange,
  taxType, onTaxTypeChange,
  assigneeId, onAssigneeChange,
  period, onPeriodChange,
  onReset,
  users = [],
}: ToolbarProps) {
  return (
    <div className="bg-panel border border-line rounded-xl px-3.5 py-3 flex items-center gap-3 mb-3.5 flex-wrap">
      {/* View switch */}
      <div className="bg-panel-2 rounded-md p-1 flex items-center gap-0.5 flex-shrink-0">
        {VIEW_BUTTONS.map((btn) => (
          <button
            key={btn.key}
            onClick={() => onViewChange(btn.key)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-all',
              view === btn.key ? 'bg-panel shadow-card text-ink' : 'text-ink-3 hover:text-ink'
            )}
          >
            {btn.icon}
            {btn.label}
          </button>
        ))}
      </div>

      <div className="h-4 w-px bg-line flex-shrink-0" />

      {/* Tax type filter chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {TAX_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => onTaxTypeChange(type)}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors border',
              taxType === type
                ? 'bg-ink text-white border-ink'
                : 'bg-panel text-ink-3 border-line hover:border-line-2 hover:text-ink'
            )}
          >
            {TAX_TYPE_LABEL[type]}
          </button>
        ))}
      </div>

      <div className="h-4 w-px bg-line flex-shrink-0" />

      {/* Selects */}
      <select
        value={assigneeId}
        onChange={(e) => onAssigneeChange(e.target.value)}
        className="text-sm bg-panel border border-line rounded-md px-2.5 py-1.5 text-ink outline-none cursor-pointer hover:border-line-2 transition-colors"
      >
        <option value="all">담당자 전체</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>{u.name}</option>
        ))}
      </select>

      <select
        value={period}
        onChange={(e) => onPeriodChange(e.target.value)}
        className="text-sm bg-panel border border-line rounded-md px-2.5 py-1.5 text-ink outline-none cursor-pointer hover:border-line-2 transition-colors"
      >
        {PERIODS.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      <div className="ml-auto flex items-center gap-2 flex-shrink-0">
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-sm text-ink-3 hover:text-ink transition-colors rounded-md hover:bg-panel-2"
        >
          <RotateCcw size={13} />
          초기화
        </button>
        <button className="flex items-center gap-1.5 px-2.5 py-1.5 text-sm text-ink-3 hover:text-ink transition-colors rounded-md hover:bg-panel-2">
          <Settings2 size={14} />
          컬럼 설정
        </button>
      </div>
    </div>
  )
}
