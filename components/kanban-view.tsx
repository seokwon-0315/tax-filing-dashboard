'use client'

import { useState, useCallback } from 'react'
import { cn, formatAmount, getDDayInfo } from '@/lib/utils'
import { Filing, FilingStatus, STAGE_COLORS, TAX_TYPE_LABEL } from '@/lib/types'
import { MessageSquare, Paperclip, Plus } from 'lucide-react'

const COLUMNS: { key: FilingStatus; label: string }[] = [
  { key: 'requested', label: '서류요청' },
  { key: 'received', label: '수령' },
  { key: 'drafting', label: '작성중' },
  { key: 'reviewing', label: '검토' },
  { key: 'submitted', label: '제출완료' },
]

interface KanbanViewProps {
  filings: Filing[]
  onStatusChange: (id: string, newStatus: FilingStatus) => void
}

function DDayChip({ deadline, isSubmitted }: { deadline: string; isSubmitted: boolean }) {
  if (isSubmitted) {
    return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#dcfae6] text-[#067647]">완료</span>
  }
  const { label, variant } = getDDayInfo(deadline)
  const styles = {
    red: 'bg-[#fee4e2] text-[#d92d20]',
    yellow: 'bg-[#fef0c7] text-[#b54708]',
    gray: 'bg-[#eaecf0] text-[#667085]',
    green: 'bg-[#dcfae6] text-[#067647]',
  }
  return <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-bold', styles[variant])}>{label}</span>
}

function KanbanCard({ filing, onDragStart }: {
  filing: Filing
  onDragStart: (e: React.DragEvent, id: string) => void
}) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, filing.id)}
      className="bg-panel rounded-lg shadow-card p-3 mb-2 cursor-grab active:cursor-grabbing border border-line hover:border-line-2 hover:shadow-lg transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="font-semibold text-sm text-ink leading-tight">{filing.clientName}</span>
        <DDayChip deadline={filing.legalDeadline} isSubmitted={filing.status === 'submitted'} />
      </div>

      <div className="flex items-center gap-1.5 mb-2">
        <span className="px-1.5 py-0.5 bg-brand-soft text-brand text-[10px] font-semibold rounded">
          {TAX_TYPE_LABEL[filing.taxType]}
        </span>
        <span className="text-[11px] text-ink-3">{filing.period}</span>
        {filing.amount && (
          <span className="text-[11px] text-ink-3 ml-auto font-medium">{formatAmount(filing.amount)}</span>
        )}
      </div>

      {filing.memo && (
        <div className={cn('text-[11px] mb-2 leading-snug', filing.isDelayed ? 'text-[#d92d20]' : 'text-ink-3')}>
          {filing.memo}
        </div>
      )}

      {filing.status === 'drafting' && (
        <div className="h-1 bg-panel-2 rounded-full overflow-hidden mb-2">
          <div className="h-full rounded-full w-[40%]" style={{ background: 'linear-gradient(90deg, #f79009, #fbbf24)' }} />
        </div>
      )}

      <div className="flex items-center justify-between">
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-semibold"
          style={{ background: filing.assigneeColor }}
        >
          {filing.assigneeName.charAt(0)}
        </div>
        <div className="flex items-center gap-2 text-ink-4">
          {filing.commentCount > 0 && (
            <span className="flex items-center gap-0.5 text-[11px]">
              <MessageSquare size={11} />{filing.commentCount}
            </span>
          )}
          {filing.attachmentCount > 0 && (
            <span className="flex items-center gap-0.5 text-[11px]">
              <Paperclip size={11} />{filing.attachmentCount}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function KanbanView({ filings, onStatusChange }: KanbanViewProps) {
  const [dragOverCol, setDragOverCol] = useState<FilingStatus | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const handleDragStart = useCallback((e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('filingId', id)
    setDraggingId(id)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent, col: FilingStatus) => {
    e.preventDefault()
    setDragOverCol(col)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent, col: FilingStatus) => {
    e.preventDefault()
    const id = e.dataTransfer.getData('filingId')
    const sourceFiling = filings.find(f => f.id === id)
    if (id && sourceFiling?.status !== col) {
      onStatusChange(id, col)
    }
    setDragOverCol(null)
    setDraggingId(null)
  }, [filings, onStatusChange])

  const handleDragEnd = useCallback(() => {
    setDragOverCol(null)
    setDraggingId(null)
  }, [])

  return (
    <div className="grid grid-cols-5 gap-3">
      {COLUMNS.map((col) => {
        const colFilings = filings.filter(f => f.status === col.key)
        const isOver = dragOverCol === col.key

        return (
          <div
            key={col.key}
            onDragOver={(e) => handleDragOver(e, col.key)}
            onDrop={(e) => handleDrop(e, col.key)}
            onDragLeave={() => setDragOverCol(null)}
            className={cn(
              'rounded-xl p-3 min-h-[520px] transition-colors',
              isOver ? 'bg-brand-soft ring-2 ring-brand ring-opacity-30' : 'bg-panel-2'
            )}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: STAGE_COLORS[col.key] }} />
              <span className="text-sm font-semibold text-ink">{col.label}</span>
              <span className="ml-auto text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-gray-soft text-gray">
                {colFilings.length}
              </span>
            </div>

            {colFilings.map((filing) => (
              <KanbanCard
                key={filing.id}
                filing={filing}
                onDragStart={handleDragStart}
              />
            ))}

            <button className="w-full mt-1 py-2 border-2 border-dashed border-line rounded-lg text-[12px] text-ink-4 hover:text-ink-3 hover:border-line-2 transition-colors flex items-center justify-center gap-1">
              <Plus size={13} />
              카드 추가
            </button>
          </div>
        )
      })}
    </div>
  )
}
