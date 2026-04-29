'use client'

import { useState, useMemo } from 'react'
import { cn, getDDayInfo } from '@/lib/utils'
import { Filing, TAX_TYPE_LABEL, User } from '@/lib/types'
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, isToday,
  format, addMonths, subMonths, getDay
} from 'date-fns'
import { ko } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Flag } from 'lucide-react'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

function getEventColor(filing: Filing) {
  if (filing.status === 'submitted') return { bg: '#dcfae6', border: '#12b76a', text: '#067647' }
  const { value } = getDDayInfo(filing.legalDeadline)
  if (value <= 3) return { bg: '#fee4e2', border: '#d92d20', text: '#d92d20' }
  if (value <= 10) return { bg: '#fef0c7', border: '#b54708', text: '#b54708' }
  return { bg: '#e7efff', border: '#2d5fd9', text: '#2d5fd9' }
}

interface CalendarViewProps {
  filings: Filing[]
  users?: User[]
}

export default function CalendarView({ filings, users = [] }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 3, 1))
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([])

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 })
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 })
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const getFilingsForDay = (day: Date) =>
    filings.filter((f) => {
      if (selectedAssignees.length > 0 && !selectedAssignees.includes(f.assigneeId)) return false
      return isSameDay(new Date(f.legalDeadline), day)
    })

  const selectedDayFilings = selectedDate ? getFilingsForDay(selectedDate) : []

  const upcomingFilings = [...filings]
    .filter(f => f.status !== 'submitted')
    .sort((a, b) => new Date(a.legalDeadline).getTime() - new Date(b.legalDeadline).getTime())
    .slice(0, 5)

  const uniqueAssignees = useMemo(() => {
    const seen = new Set<string>()
    return filings.reduce<{ id: string; name: string; color: string }[]>((acc, f) => {
      if (!seen.has(f.assigneeId)) {
        seen.add(f.assigneeId)
        acc.push({ id: f.assigneeId, name: f.assigneeName, color: f.assigneeColor })
      }
      return acc
    }, [])
  }, [filings])

  return (
    <div className="flex gap-4">
      {/* Main calendar */}
      <div className="flex-1 bg-panel rounded-xl border border-line overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-panel-2 transition-colors"
            >
              <ChevronLeft size={16} className="text-ink-3" />
            </button>
            <h2 className="text-base font-bold text-ink min-w-[120px] text-center">
              {format(currentMonth, 'yyyy년 M월', { locale: ko })}
            </h2>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-panel-2 transition-colors"
            >
              <ChevronRight size={16} className="text-ink-3" />
            </button>
          </div>
          <button
            onClick={() => setCurrentMonth(new Date())}
            className="px-3 py-1.5 text-sm text-ink-3 border border-line rounded-md hover:bg-panel-2 transition-colors"
          >
            오늘
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 bg-panel-2 border-b border-line">
          {WEEKDAYS.map((day, i) => (
            <div key={day} className={cn('py-2 text-center text-[12px] font-semibold', i === 0 ? 'text-[#d92d20]' : 'text-ink-3')}>
              {day}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7">
          {days.map((day, idx) => {
            const dayFilings = getFilingsForDay(day)
            const isCurrentMonth = isSameMonth(day, currentMonth)
            const isSelected = selectedDate ? isSameDay(day, selectedDate) : false
            const today = isToday(day)
            const isSunday = getDay(day) === 0

            return (
              <div
                key={day.toISOString()}
                onClick={() => setSelectedDate(isSelected ? null : day)}
                className={cn(
                  'min-h-[108px] p-1.5 border-b border-r border-line cursor-pointer transition-colors',
                  !isCurrentMonth && 'bg-panel-2 opacity-50',
                  isSelected && 'bg-brand-soft',
                  isCurrentMonth && !isSelected && 'hover:bg-[#fafbfc]',
                  idx % 7 === 6 && 'border-r-0'
                )}
              >
                <div className="flex justify-start mb-1">
                  <span className={cn(
                    'w-6 h-6 flex items-center justify-center text-xs font-semibold rounded-full',
                    today ? 'bg-ink text-white' : isSunday ? 'text-[#d92d20]' : 'text-ink-2'
                  )}>
                    {format(day, 'd')}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {dayFilings.slice(0, 2).map((f) => {
                    const colors = getEventColor(f)
                    const { value } = getDDayInfo(f.legalDeadline)
                    return (
                      <div
                        key={f.id}
                        className="text-[10px] px-1.5 py-0.5 rounded truncate font-medium flex items-center gap-1"
                        style={{ background: colors.bg, color: colors.text, borderLeft: `3px solid ${colors.border}` }}
                      >
                        {f.status !== 'submitted' && value <= 3 && <Flag size={8} />}
                        {f.clientName}
                      </div>
                    )
                  })}
                  {dayFilings.length > 2 && (
                    <div className="text-[10px] text-ink-3 pl-1">+{dayFilings.length - 2}건</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-[280px] flex-shrink-0 flex flex-col gap-3">
        {/* Legend */}
        <div className="bg-panel rounded-xl border border-line p-4">
          <h3 className="text-sm font-semibold text-ink mb-3">범례</h3>
          <div className="space-y-2">
            {[
              { bg: '#fee4e2', border: '#d92d20', text: '마감 임박 (D-3)' },
              { bg: '#fef0c7', border: '#b54708', text: '마감 예정 (D-10)' },
              { bg: '#e7efff', border: '#2d5fd9', text: '작성/검토 중' },
              { bg: '#dcfae6', border: '#12b76a', text: '제출 완료' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: item.bg, borderLeft: `3px solid ${item.border}` }} />
                <span className="text-[12px] text-ink-3">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Selected date */}
        {selectedDate && (
          <div className="bg-panel rounded-xl border border-line p-4">
            <h3 className="text-sm font-semibold text-ink mb-3">
              {format(selectedDate, 'M월 d일', { locale: ko })} 신고건
            </h3>
            {selectedDayFilings.length === 0 ? (
              <p className="text-[12px] text-ink-4">없음</p>
            ) : (
              <div className="space-y-2">
                {selectedDayFilings.map((f) => {
                  const colors = getEventColor(f)
                  return (
                    <div key={f.id} className="p-2 rounded-md text-[12px]" style={{ background: colors.bg, borderLeft: `3px solid ${colors.border}` }}>
                      <div className="font-semibold" style={{ color: colors.text }}>{f.clientName}</div>
                      <div className="text-ink-3">{TAX_TYPE_LABEL[f.taxType]} · {f.assigneeName}</div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Upcoming */}
        <div className="bg-panel rounded-xl border border-line p-4 flex-1">
          <h3 className="text-sm font-semibold text-ink mb-3">임박 마감 처리</h3>
          <div className="space-y-2">
            {upcomingFilings.length === 0 && <p className="text-[12px] text-ink-4">없음</p>}
            {upcomingFilings.map((f) => {
              const { label, variant } = getDDayInfo(f.legalDeadline)
              const deadline = new Date(f.legalDeadline)
              const chipClass = {
                red: 'bg-[#fee4e2] text-[#d92d20]',
                yellow: 'bg-[#fef0c7] text-[#b54708]',
                gray: 'bg-[#eaecf0] text-[#667085]',
                green: 'bg-[#dcfae6] text-[#067647]',
              }[variant]
              return (
                <div key={f.id} className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: variant === 'red' ? '#d92d20' : variant === 'yellow' ? '#f79009' : '#2d5fd9' }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-medium text-ink truncate">{f.clientName}</div>
                    <div className="text-[11px] text-ink-3">{TAX_TYPE_LABEL[f.taxType]} · {format(deadline, 'M/d')}</div>
                  </div>
                  <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0', chipClass)}>{label}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Assignee filter */}
        {uniqueAssignees.length > 0 && (
          <div className="bg-panel rounded-xl border border-line p-4">
            <h3 className="text-sm font-semibold text-ink mb-3">담당자 필터</h3>
            <div className="space-y-2">
              {uniqueAssignees.map((u) => (
                <label key={u.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedAssignees.includes(u.id)}
                    onChange={() => setSelectedAssignees(prev =>
                      prev.includes(u.id) ? prev.filter(a => a !== u.id) : [...prev, u.id]
                    )}
                    className="w-3.5 h-3.5 rounded border-line-2 cursor-pointer accent-brand"
                  />
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0" style={{ background: u.color }}>
                    {u.name.charAt(0)}
                  </div>
                  <span className="text-[12px] text-ink">{u.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
