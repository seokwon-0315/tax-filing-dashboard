'use client'

import { cn, formatAmount } from '@/lib/utils'
import { TrendingUp } from 'lucide-react'
import { SummaryStats as SummaryStatsType } from '@/lib/types'

interface SummaryStatsProps {
  stats: SummaryStatsType
  loading?: boolean
  activeFilter: string | null
  onFilterClick: (key: string | null) => void
}

const CARDS = [
  { key: 'urgent', label: '마감 임박 (D-3 이내)', dotColor: '#d92d20', valueColor: '#d92d20', subText: '즉시 처리 필요' },
  { key: 'noReceipt', label: '서류 미수령', dotColor: '#f79009', subText: '거래처 연락 필요' },
  { key: 'working', label: '작성·검토중', dotColor: '#7a5af8', subText: '진행 중' },
  { key: 'done', label: '이번달 제출완료', dotColor: '#12b76a', subText: '전월 대비 +3건', subGreen: true },
  { key: 'amount', label: '이번달 납부세액', dotColor: '#2d5fd9', subText: '납부' },
]

export default function SummaryStats({ stats, loading, activeFilter, onFilterClick }: SummaryStatsProps) {
  const getValue = (key: string) => {
    if (key === 'urgent') return `${stats.urgent}건`
    if (key === 'noReceipt') return `${stats.noReceipt}건`
    if (key === 'working') return `${stats.working}건`
    if (key === 'done') return `${stats.done}건`
    if (key === 'amount') return formatAmount(stats.totalAmount)
    return '—'
  }

  if (loading) {
    return (
      <div className="grid grid-cols-5 gap-3 mb-6">
        {CARDS.map((c) => (
          <div key={c.key} className="bg-panel rounded-xl p-4 border border-line h-[100px] skeleton" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-5 gap-3 mb-6">
      {CARDS.map((card) => {
        const isActive = activeFilter === card.key
        return (
          <button
            key={card.key}
            onClick={() => onFilterClick(isActive ? null : card.key)}
            className={cn(
              'bg-panel rounded-xl p-4 text-left transition-all cursor-pointer border shadow-card hover:-translate-y-0.5',
              isActive ? 'border-ink shadow-lg' : 'border-line hover:border-line-2'
            )}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <span className="inline-block w-2 h-2 rounded-full flex-shrink-0" style={{ background: card.dotColor }} />
              <span className="text-[13px] text-ink-3 truncate">{card.label}</span>
            </div>
            <div
              className="text-[28px] font-bold leading-none mb-1.5"
              style={{ letterSpacing: '-0.5px', color: card.valueColor ?? '#1b1f27' }}
            >
              {getValue(card.key)}
            </div>
            <div className="text-[12px] text-ink-3">
              {card.key === 'done' ? (
                <span className="flex items-center gap-1">
                  <TrendingUp size={11} className="text-[#12b76a]" />
                  <span className="text-[#12b76a]">{card.subText}</span>
                </span>
              ) : card.key === 'amount' ? (
                <span className="flex gap-2">
                  <span className="text-[#d92d20]">환급 ₩120만</span>
                  <span>고지 ₩28만</span>
                </span>
              ) : (
                <span>{card.subText}</span>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}
