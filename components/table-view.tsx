'use client'

import { useState, useEffect } from 'react'
import { cn, formatAmount, getDDayInfo } from '@/lib/utils'
import { Filing, FilingStatus, TaxType, STATUS_STEP, TAX_TYPE_LABEL, DEFAULT_STEPS, WITHHOLDING_STEPS } from '@/lib/types'
import { MessageSquare, Paperclip, Pencil, Trash2, Check, X, Loader2, Building2, User } from 'lucide-react'

interface TableViewProps {
  filings: Filing[]
  selectedRows: string[]
  onRowSelect: (id: string) => void
  onSelectAll: () => void
  onEdit: (filing: Filing) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: FilingStatus) => void
}

/* ── 진행단계 스테퍼 (클릭 가능) ── */
function StatusStepper({
  filingId, status, taxType, isDelayed, onStatusChange,
}: {
  filingId: string; status: FilingStatus; taxType: TaxType
  isDelayed?: boolean; onStatusChange: (id: string, s: FilingStatus) => void
}) {
  const steps = taxType === 'withholding' ? WITHHOLDING_STEPS : DEFAULT_STEPS
  const currentStep = STATUS_STEP[status]

  return (
    <div className="flex items-center">
      {steps.map((step, i) => {
        const stepNum = i + 1
        const isDone = stepNum < currentStep
        const isActive = stepNum === currentStep
        const isDelayedStep = isActive && isDelayed
        return (
          <div key={step.key} className="flex items-center">
            {i > 0 && (
              <div className="h-0.5 w-3 transition-colors" style={{ background: stepNum <= currentStep ? '#1b1f27' : '#e4e7ec' }} />
            )}
            <div
              className="flex flex-col items-center gap-0.5 cursor-pointer group/step"
              onClick={() => onStatusChange(filingId, step.key)}
              title={step.label + '으로 변경'}
            >
              <div
                className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[10px] font-semibold transition-all group-hover/step:scale-110"
                style={
                  isDone
                    ? { background: '#1b1f27', color: 'white' }
                    : isActive
                    ? {
                        background: isDelayedStep ? '#f79009' : '#2d5fd9',
                        color: 'white',
                        boxShadow: `0 0 0 3px ${isDelayedStep ? '#fef0c7' : '#e7efff'}`,
                      }
                    : { background: 'transparent', border: '1.5px solid #e4e7ec', color: '#9ca3af' }
                }
              >
                {isDone ? <Check size={10} strokeWidth={3} /> : stepNum}
              </div>
              <span
                className="text-[9px] whitespace-nowrap"
                style={{ color: isActive ? (isDelayedStep ? '#f79009' : '#2d5fd9') : '#9ca3af' }}
              >
                {step.label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ── D-Day 칩 ── */
function DDayChip({ deadline, isSubmitted }: { deadline: string; isSubmitted: boolean }) {
  if (isSubmitted) {
    return (
      <span className="inline-flex items-center justify-center min-w-[52px] px-2 py-1 rounded-md text-xs font-bold bg-[#dcfae6] text-[#067647]">
        완료
      </span>
    )
  }
  const { label, variant } = getDDayInfo(deadline)
  const styles = {
    red: 'bg-[#fee4e2] text-[#d92d20]',
    yellow: 'bg-[#fef0c7] text-[#b54708]',
    gray: 'bg-[#eaecf0] text-[#667085]',
    green: 'bg-[#dcfae6] text-[#067647]',
  }
  return (
    <span className={cn('inline-flex items-center justify-center min-w-[52px] px-2 py-1 rounded-md text-xs font-bold', styles[variant])}>
      {label}
    </span>
  )
}

/* ── 거래처 상세 팝업 ── */
interface ClientDetail {
  id: string; name: string; bizNo: string; representative: string
  industry: string; type: string; status: string; region: string
  assigneeName: string; contractDate: string; activeFilingsCount: number
}

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  active:    { label: '활성',    cls: 'bg-[#dcfae6] text-[#067647]' },
  inactive:  { label: '휴업중',  cls: 'bg-[#fef0c7] text-[#b54708]' },
  suspended: { label: '계약종료', cls: 'bg-[#eaecf0] text-[#667085]' },
}

function ClientPopup({ clientId, anchorRect, onClose }: {
  clientId: string; anchorRect: DOMRect; onClose: () => void
}) {
  const [data, setData] = useState<ClientDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch(`/api/clients/${clientId}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => { setError(true); setLoading(false) })
  }, [clientId])

  // Position: below the cell, left-aligned
  const top = anchorRect.bottom + window.scrollY + 8
  const left = Math.min(anchorRect.left + window.scrollX, window.innerWidth - 300)

  return (
    <>
      <div className="fixed inset-0 z-[998]" onClick={onClose} />
      <div
        className="fixed z-[999] bg-panel rounded-xl shadow-xl border border-line w-[280px] p-4"
        style={{ top, left }}
      >
        <button onClick={onClose} className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded hover:bg-panel-2 text-ink-4">
          <X size={13} />
        </button>

        {loading && (
          <div className="flex items-center justify-center h-24">
            <Loader2 size={18} className="animate-spin text-ink-3" />
          </div>
        )}
        {error && <p className="text-sm text-ink-3 text-center py-4">불러오기 실패</p>}
        {data && (
          <>
            <div className="flex items-center gap-2 mb-3 pr-6">
              <div className="w-9 h-9 rounded-lg bg-brand-soft flex items-center justify-center flex-shrink-0">
                <Building2 size={16} className="text-brand" />
              </div>
              <div>
                <div className="font-semibold text-sm text-ink leading-tight">{data.name}</div>
                <div className="text-[11px] text-ink-3">{data.bizNo}</div>
              </div>
            </div>
            <div className="space-y-1.5">
              {[
                { label: '업종', value: data.industry },
                { label: '유형', value: data.type === 'corporate' ? '법인' : '개인' },
                { label: '대표자', value: data.representative },
                { label: '담당자', value: data.assigneeName },
                { label: '계약일', value: data.contractDate },
                { label: '진행 신고건', value: `${data.activeFilingsCount}건` },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between text-[12px]">
                  <span className="text-ink-3 w-20 flex-shrink-0">{row.label}</span>
                  <span className="text-ink font-medium text-right">{row.value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-ink-3 w-20 flex-shrink-0">상태</span>
                <span className={cn('px-1.5 py-0.5 rounded text-[11px] font-semibold', STATUS_MAP[data.status]?.cls ?? 'bg-panel-2 text-ink-3')}>
                  {STATUS_MAP[data.status]?.label ?? data.status}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}

/* ── 메인 TableView ── */
export default function TableView({
  filings, selectedRows, onRowSelect, onSelectAll, onEdit, onDelete, onStatusChange,
}: TableViewProps) {
  const allSelected = filings.length > 0 && filings.every(f => selectedRows.includes(f.id))
  const [popup, setPopup] = useState<{ clientId: string; rect: DOMRect } | null>(null)

  const handleClientClick = (e: React.MouseEvent, clientId: string | null) => {
    if (!clientId) return
    e.stopPropagation()
    setPopup({ clientId, rect: (e.currentTarget as HTMLElement).getBoundingClientRect() })
  }

  if (filings.length === 0) {
    return (
      <div className="bg-panel rounded-xl border border-line flex items-center justify-center h-64 text-ink-4 text-sm">
        조건에 맞는 신고건이 없습니다.
      </div>
    )
  }

  return (
    <>
      <div className="bg-panel rounded-xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead>
              <tr className="bg-panel-2 border-b border-line">
                <th className="w-10 px-3.5 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={onSelectAll}
                    className="w-4 h-4 rounded border-line-2 cursor-pointer accent-brand"
                  />
                </th>
                {['거래처', '세목 · 신고기간', '진행 단계', '담당자', 'D-Day', '금액', '메모', ''].map((h) => (
                  <th key={h} className={cn(
                    'px-3.5 py-3 text-[12px] font-semibold uppercase tracking-wide text-ink-3 whitespace-nowrap',
                    h === '금액' ? 'text-right' : 'text-left'
                  )}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filings.map((filing) => {
                const isSelected = selectedRows.includes(filing.id)
                return (
                  <tr
                    key={filing.id}
                    className={cn(
                      'border-b border-line last:border-0 transition-colors group',
                      isSelected ? 'bg-brand-soft' : 'hover:bg-[#fafbfc]'
                    )}
                  >
                    <td className="px-3.5 py-3.5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onRowSelect(filing.id)}
                        className="w-4 h-4 rounded border-line-2 cursor-pointer accent-brand"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </td>

                    {/* 거래처명 — 클릭 시 팝업 */}
                    <td className="px-3.5 py-3.5">
                      <button
                        onClick={(e) => handleClientClick(e, filing.clientId)}
                        className={cn(
                          'text-left font-medium text-sm transition-colors',
                          filing.clientId ? 'text-brand hover:underline cursor-pointer' : 'text-ink cursor-default'
                        )}
                      >
                        {filing.clientName}
                      </button>
                    </td>

                    <td className="px-3.5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-brand-soft text-brand">
                          {TAX_TYPE_LABEL[filing.taxType]}
                        </span>
                        <span className="text-[12px] text-ink-3">{filing.period}</span>
                      </div>
                    </td>

                    <td className="px-3.5 py-3.5">
                      <StatusStepper
                        filingId={filing.id}
                        status={filing.status}
                        taxType={filing.taxType}
                        isDelayed={filing.isDelayed}
                        onStatusChange={onStatusChange}
                      />
                    </td>

                    <td className="px-3.5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0"
                          style={{ background: filing.assigneeColor }}
                        >
                          {filing.assigneeName.charAt(0)}
                        </div>
                        <span className="text-sm text-ink">{filing.assigneeName}</span>
                      </div>
                    </td>

                    <td className="px-3.5 py-3.5">
                      <DDayChip deadline={filing.legalDeadline} isSubmitted={filing.status === 'submitted'} />
                    </td>

                    <td className="px-3.5 py-3.5 text-right">
                      <span className="text-sm font-medium text-ink tabular-nums">
                        {formatAmount(filing.amount)}
                      </span>
                    </td>

                    <td className="px-3.5 py-3.5 max-w-[180px]">
                      <div className="flex items-center gap-2">
                        {filing.memo && (
                          <span className="text-[12px] text-ink-3 truncate">{filing.memo}</span>
                        )}
                        <div className="flex items-center gap-1.5 ml-auto flex-shrink-0">
                          {filing.commentCount > 0 && (
                            <span className="flex items-center gap-0.5 text-[11px] text-ink-4">
                              <MessageSquare size={11} />
                              {filing.commentCount}
                            </span>
                          )}
                          {filing.attachmentCount > 0 && (
                            <span className="flex items-center gap-0.5 text-[11px] text-ink-4">
                              <Paperclip size={11} />
                              {filing.attachmentCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-3.5 py-3.5 w-20">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => { e.stopPropagation(); onEdit(filing) }}
                          className="w-7 h-7 flex items-center justify-center rounded hover:bg-brand-soft text-ink-4 hover:text-brand transition-colors"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); onDelete(filing.id) }}
                          className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#fee4e2] text-ink-4 hover:text-[#d92d20] transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {popup && (
        <ClientPopup
          clientId={popup.clientId}
          anchorRect={popup.rect}
          onClose={() => setPopup(null)}
        />
      )}
    </>
  )
}
