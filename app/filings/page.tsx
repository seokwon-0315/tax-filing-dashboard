'use client'

import { useState, useCallback, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Sidebar from '@/components/sidebar'
import Topbar from '@/components/topbar'
import SummaryStats from '@/components/summary-stats'
import Toolbar from '@/components/toolbar'
import TableView from '@/components/table-view'
import KanbanView from '@/components/kanban-view'
import CalendarView from '@/components/calendar-view'
import FilingFormModal, { FilingFormData } from '@/components/filing-form-modal'
import { useToast } from '@/components/toast'
import { useConfirm } from '@/components/confirm-dialog'
import { Filing, FilingListState, FilingStatus, SummaryStats as SummaryStatsType, TaxType, User } from '@/lib/types'
import { Plus, Download, Send, Loader2, ChevronRight, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

/* ── 세무 연간 캘린더 ── */
interface TaxDeadline {
  date: string   // YYYY-MM-DD
  label: string
  taxType: 'vat' | 'withholding' | 'income' | 'corporate' | 'other'
}

const TAX_DEADLINES_2026: TaxDeadline[] = [
  { date: '2026-04-25', label: '부가세 1기 예정신고',     taxType: 'vat' },
  { date: '2026-04-30', label: '원천세 3월분',            taxType: 'withholding' },
  { date: '2026-05-12', label: '원천세 4월분',            taxType: 'withholding' },
  { date: '2026-05-31', label: '종합소득세 확정신고',     taxType: 'income' },
  { date: '2026-06-10', label: '원천세 5월분',            taxType: 'withholding' },
  { date: '2026-06-30', label: '성실신고 종합소득세',     taxType: 'income' },
  { date: '2026-07-10', label: '원천세 6월분',            taxType: 'withholding' },
  { date: '2026-07-25', label: '부가세 1기 확정신고',     taxType: 'vat' },
  { date: '2026-08-10', label: '원천세 7월분',            taxType: 'withholding' },
  { date: '2026-08-31', label: '법인세 중간예납',         taxType: 'corporate' },
  { date: '2026-09-10', label: '원천세 8월분',            taxType: 'withholding' },
  { date: '2026-10-12', label: '원천세 9월분',            taxType: 'withholding' },
  { date: '2026-10-25', label: '부가세 2기 예정신고',     taxType: 'vat' },
  { date: '2026-11-10', label: '원천세 10월분',           taxType: 'withholding' },
  { date: '2026-11-30', label: '종합소득세 예정신고',     taxType: 'income' },
  { date: '2026-12-10', label: '원천세 11월분',           taxType: 'withholding' },
  { date: '2027-01-12', label: '원천세 12월분',           taxType: 'withholding' },
  { date: '2027-01-25', label: '부가세 2기 확정신고',     taxType: 'vat' },
  { date: '2027-03-31', label: '법인세 확정신고',         taxType: 'corporate' },
]

const TAX_COLOR_CAL: Record<string, string> = {
  vat:         '#2d5fd9',
  withholding: '#7c3aed',
  income:      '#059669',
  corporate:   '#d97706',
  other:       '#667085',
}

function getWeekLabel(dateStr: string, today: Date): string {
  const d = new Date(dateStr)
  const diffMs = d.getTime() - today.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  const mon = today.getDay() === 0 ? -6 : 1 - today.getDay()
  const startOfWeek = new Date(today); startOfWeek.setDate(today.getDate() + mon)
  const endOfWeek = new Date(startOfWeek); endOfWeek.setDate(startOfWeek.getDate() + 6)
  const nextMon = new Date(startOfWeek); nextMon.setDate(startOfWeek.getDate() + 7)
  const nextSun = new Date(nextMon); nextSun.setDate(nextMon.getDate() + 6)

  if (d >= startOfWeek && d <= endOfWeek) return '이번 주'
  if (d >= nextMon && d <= nextSun) return '다음 주'
  return `${d.getMonth() + 1}월`
}

function TaxCalendar() {
  const today = new Date()
  const upcoming = TAX_DEADLINES_2026
    .filter(dl => new Date(dl.date) >= today)
    .slice(0, 8)

  const KO_WEEKDAY = ['일', '월', '화', '수', '목', '금', '토']

  return (
    <div className="bg-panel border border-line rounded-xl p-4 mb-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-brand" />
          <span className="text-sm font-semibold text-ink">세무 연간 캘린더</span>
          <span className="text-[12px] text-ink-3">앞으로 예정된 주요 법정 마감일</span>
        </div>
        <button className="flex items-center gap-1 text-[12px] text-ink-3 hover:text-brand transition-colors">
          전체 보기 <ChevronRight size={13} />
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {upcoming.map((dl, i) => {
          const d = new Date(dl.date)
          const diffMs = d.getTime() - today.getTime()
          const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
          const isUrgent = diffDays <= 7
          const weekLabel = getWeekLabel(dl.date, today)
          const color = TAX_COLOR_CAL[dl.taxType]

          return (
            <div
              key={`${dl.date}-${i}`}
              className={cn(
                'flex-shrink-0 w-[140px] rounded-lg border p-3 transition-all',
                isUrgent
                  ? 'bg-[#fff5f5] border-[#fca5a5]'
                  : 'bg-panel-2 border-line hover:border-line-2'
              )}
            >
              <div className={cn(
                'text-[10px] font-semibold mb-1.5',
                isUrgent ? 'text-[#d92d20]' : 'text-ink-3'
              )}>
                {weekLabel}
              </div>
              <div className="flex items-baseline gap-1 mb-1">
                <span className={cn('text-[18px] font-bold leading-none', isUrgent ? 'text-[#d92d20]' : 'text-ink')}>
                  {d.getMonth() + 1}/{d.getDate()}
                </span>
                <span className={cn('text-[11px]', isUrgent ? 'text-[#d92d20]' : 'text-ink-3')}>
                  {KO_WEEKDAY[d.getDay()]}
                </span>
              </div>
              <div className="text-[11px] font-medium leading-tight" style={{ color }}>{dl.label}</div>
              {isUrgent && (
                <div className="mt-1.5 text-[10px] font-semibold text-[#d92d20]">D-{diffDays}</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const DEFAULT_FILTERS: FilingListState['filters'] = {
  taxType: 'all',
  assigneeId: 'all',
  period: '2026-04',
  statusFilter: null,
  search: '',
}

function buildQuery(filters: FilingListState['filters']) {
  const params = new URLSearchParams()
  if (filters.taxType !== 'all') params.set('taxType', filters.taxType)
  if (filters.assigneeId !== 'all') params.set('assigneeId', filters.assigneeId)
  if (filters.period) params.set('period', filters.period)
  if (filters.search) params.set('q', filters.search)
  if (filters.statusFilter) params.set('statusFilter', filters.statusFilter)
  return params.toString()
}

function FilingsPageInner() {
  const searchParams = useSearchParams()

  // View persistence
  const [view, setView] = useState<FilingListState['view']>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('tx_view') as FilingListState['view']) || 'table'
    }
    return 'table'
  })

  const [filters, setFilters] = useState<FilingListState['filters']>(() => {
    const taxType = searchParams.get('taxType') as TaxType | null
    return { ...DEFAULT_FILTERS, taxType: taxType ?? 'all' }
  })
  const [selectedRows, setSelectedRows] = useState<string[]>([])

  const [filings, setFilings] = useState<Filing[]>([])
  const [stats, setStats] = useState<SummaryStatsType>({ urgent: 0, noReceipt: 0, working: 0, done: 0, totalAmount: 0 })
  const [users, setUsers] = useState<User[]>([])

  const [loadingFilings, setLoadingFilings] = useState(true)
  const [loadingStats, setLoadingStats] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingFiling, setEditingFiling] = useState<Filing | null>(null)
  const [formLoading, setFormLoading] = useState(false)

  const { toast } = useToast()
  const { confirm } = useConfirm()

  // Persist view
  useEffect(() => {
    localStorage.setItem('tx_view', view)
  }, [view])

  // Load users once
  useEffect(() => {
    fetch('/api/users')
      .then(r => r.json())
      .then(setUsers)
      .catch(() => toast('사용자 목록을 불러오지 못했습니다.', 'error'))
  }, [])

  // Load filings when filters change
  useEffect(() => {
    setLoadingFilings(true)
    const qs = buildQuery(filters)
    fetch(`/api/filings${qs ? `?${qs}` : ''}`)
      .then(r => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setFilings(data)
          setSelectedRows([])
        } else {
          throw new Error(data.error)
        }
      })
      .catch(() => toast('신고건 목록을 불러오지 못했습니다.', 'error'))
      .finally(() => setLoadingFilings(false))
  }, [filters])

  // Load summary stats
  const fetchStats = useCallback(() => {
    setLoadingStats(true)
    fetch('/api/dashboard/summary')
      .then(r => r.json())
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoadingStats(false))
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  const updateFilter = useCallback((patch: Partial<FilingListState['filters']>) => {
    setFilters(prev => ({ ...prev, ...patch }))
  }, [])

  const handleReset = useCallback(() => setFilters(DEFAULT_FILTERS), [])

  const handleStatFilter = useCallback((key: string | null) => {
    const map: Record<string, FilingListState['filters']['statusFilter']> = {
      urgent: 'urgent', noReceipt: 'noreceipt', working: 'working', done: 'done',
    }
    updateFilter({ statusFilter: key ? (map[key] ?? null) : null })
  }, [updateFilter])

  // Active stat filter key (for card highlight)
  const activeStatFilter = (() => {
    const reverse: Record<string, string> = {
      urgent: 'urgent', noreceipt: 'noReceipt', working: 'working', done: 'done',
    }
    return filters.statusFilter ? (reverse[filters.statusFilter] ?? null) : null
  })()

  // ── CRUD ──────────────────────────────────────────────────

  const handleFormSubmit = async (data: FilingFormData) => {
    setFormLoading(true)
    try {
      const payload = {
        ...data,
        amount: data.amount ? Number(data.amount) : null,
      }

      const url = editingFiling ? `/api/filings/${editingFiling.id}` : '/api/filings'
      const method = editingFiling ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)

      if (editingFiling) {
        setFilings(prev => prev.map(f => f.id === editingFiling.id ? result : f))
        toast('신고건이 수정되었습니다.')
      } else {
        setFilings(prev => [...prev, result])
        toast('신고건이 추가되었습니다.')
      }
      fetchStats()
      setFormOpen(false)
      setEditingFiling(null)
    } catch (e: any) {
      toast(e.message || '저장에 실패했습니다.', 'error')
    } finally {
      setFormLoading(false)
    }
  }

  const handleEdit = useCallback((filing: Filing) => {
    setEditingFiling(filing)
    setFormOpen(true)
  }, [])

  const handleDelete = useCallback(async (id: string) => {
    const ok = await confirm({
      title: '신고건 삭제',
      message: '이 신고건을 삭제하면 복구할 수 없습니다. 계속하시겠습니까?',
      confirmLabel: '삭제',
      danger: true,
    })
    if (!ok) return

    try {
      const res = await fetch(`/api/filings/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setFilings(prev => prev.filter(f => f.id !== id))
      setSelectedRows(prev => prev.filter(r => r !== id))
      fetchStats()
      toast('신고건이 삭제되었습니다.')
    } catch {
      toast('삭제에 실패했습니다.', 'error')
    }
  }, [confirm, fetchStats, toast])

  const handleBulkDelete = useCallback(async () => {
    if (selectedRows.length === 0) return
    const ok = await confirm({
      title: `${selectedRows.length}건 일괄 삭제`,
      message: `선택한 ${selectedRows.length}건을 모두 삭제합니다. 이 작업은 복구할 수 없습니다.`,
      confirmLabel: '전체 삭제',
      danger: true,
    })
    if (!ok) return

    try {
      await Promise.all(selectedRows.map(id => fetch(`/api/filings/${id}`, { method: 'DELETE' })))
      setFilings(prev => prev.filter(f => !selectedRows.includes(f.id)))
      setSelectedRows([])
      fetchStats()
      toast(`${selectedRows.length}건이 삭제되었습니다.`)
    } catch {
      toast('일부 삭제에 실패했습니다.', 'error')
    }
  }, [selectedRows, confirm, fetchStats, toast])

  const handleStatusChange = useCallback(async (id: string, newStatus: FilingStatus) => {
    // Optimistic update
    setFilings(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f))

    try {
      const res = await fetch(`/api/filings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error()
      fetchStats()
      toast('진행 단계가 변경되었습니다.')
    } catch {
      // Rollback on error
      setFilings(prev => prev.map(f => f.id === id ? { ...f } : f))
      toast('상태 변경에 실패했습니다.', 'error')
    }
  }, [fetchStats, toast])

  // Row selection
  const handleRowSelect = useCallback((id: string) => {
    setSelectedRows(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    )
  }, [])

  const handleSelectAll = useCallback(() => {
    setSelectedRows(prev =>
      prev.length === filings.length ? [] : filings.map(f => f.id)
    )
  }, [filings])

  const openAddModal = () => {
    setEditingFiling(null)
    setFormOpen(true)
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          search={filters.search}
          onSearchChange={(v) => updateFilter({ search: v })}
        />

        <main className="flex-1 px-7 pt-6 pb-12">
          {/* Page head */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-[24px] font-bold text-ink" style={{ letterSpacing: '-0.5px' }}>
                세금 신고현황
              </h1>
              <p className="text-sm text-ink-3 mt-0.5">
                {loadingFilings
                  ? '불러오는 중...'
                  : `총 ${filings.length}건`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {selectedRows.length > 0 && (
                <>
                  <span className="text-sm text-brand font-medium">{selectedRows.length}건 선택</span>
                  <button
                    onClick={handleBulkDelete}
                    className="px-3 py-2 text-sm font-medium text-[#d92d20] border border-[#fee4e2] rounded-lg hover:bg-[#fee4e2] transition-colors"
                  >
                    선택 삭제
                  </button>
                </>
              )}
              <button className="flex items-center gap-1.5 px-3.5 py-2 text-sm text-ink-2 border border-line rounded-lg hover:bg-panel-2 transition-colors">
                <Download size={14} />
                엑셀 내보내기
              </button>
              <button className="flex items-center gap-1.5 px-3.5 py-2 text-sm text-ink-2 border border-line rounded-lg hover:bg-panel-2 transition-colors">
                <Send size={14} />
                알림톡 발송
              </button>
              <button
                onClick={openAddModal}
                className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-brand rounded-lg hover:bg-[#2451c7] transition-colors font-medium"
              >
                <Plus size={15} />
                신고건 추가
              </button>
            </div>
          </div>

          {/* 세무 연간 캘린더 */}
          <TaxCalendar />

          {/* Summary stats */}
          <SummaryStats
            stats={stats}
            loading={loadingStats}
            activeFilter={activeStatFilter}
            onFilterClick={handleStatFilter}
          />

          {/* Toolbar */}
          <Toolbar
            view={view}
            onViewChange={setView}
            taxType={filters.taxType}
            onTaxTypeChange={(v) => updateFilter({ taxType: v })}
            assigneeId={filters.assigneeId}
            onAssigneeChange={(v) => updateFilter({ assigneeId: v })}
            period={filters.period}
            onPeriodChange={(v) => updateFilter({ period: v })}
            onReset={handleReset}
            users={users}
          />

          {/* Loading overlay */}
          {loadingFilings ? (
            <div className="flex items-center justify-center h-64 bg-panel rounded-xl border border-line">
              <div className="flex items-center gap-2 text-ink-3">
                <Loader2 size={18} className="animate-spin" />
                <span className="text-sm">불러오는 중...</span>
              </div>
            </div>
          ) : (
            <>
              {view === 'table' && (
                <TableView
                  filings={filings}
                  selectedRows={selectedRows}
                  onRowSelect={handleRowSelect}
                  onSelectAll={handleSelectAll}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              )}
              {view === 'kanban' && (
                <KanbanView
                  filings={filings}
                  onStatusChange={handleStatusChange}
                />
              )}
              {view === 'calendar' && (
                <CalendarView filings={filings} />
              )}
            </>
          )}
        </main>
      </div>

      {/* Form modal */}
      <FilingFormModal
        open={formOpen}
        filing={editingFiling}
        users={users}
        onClose={() => { setFormOpen(false); setEditingFiling(null) }}
        onSubmit={handleFormSubmit}
        loading={formLoading}
      />
    </div>
  )
}

export default function FilingsPage() {
  return (
    <Suspense>
      <FilingsPageInner />
    </Suspense>
  )
}
