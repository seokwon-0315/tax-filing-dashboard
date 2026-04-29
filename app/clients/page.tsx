'use client'

import { useState, useEffect, useCallback } from 'react'
import PageShell from '@/components/page-shell'
import ClientFormModal, { ClientFormData } from '@/components/client-form-modal'
import { useToast } from '@/components/toast'
import { useConfirm } from '@/components/confirm-dialog'
import { cn } from '@/lib/utils'
import { Plus, Download, Upload, Pencil, Trash2, Loader2, RotateCcw, Building2, Users, AlertTriangle, UserPlus } from 'lucide-react'

interface Client {
  id: string; name: string; bizNo: string; representative: string
  industry: string; type: string; assigneeId: string; assigneeName: string
  assigneeColor: string; contractDate: string; status: string; region: string
  activeFilingsCount: number
}
interface User { id: string; name: string; avatarColor: string }

const STATUS_LABEL: Record<string, string> = { active: '활성', inactive: '휴업중', suspended: '계약종료' }
const STATUS_COLOR: Record<string, string> = {
  active: 'bg-[#dcfae6] text-[#067647]',
  inactive: 'bg-[#fef0c7] text-[#b54708]',
  suspended: 'bg-[#eaecf0] text-[#667085]',
}
const INDUSTRIES = ['all', '제조업', '도소매', '서비스업', '음식점', 'IT/소프트웨어', '건설업', '기타']

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ type: 'all', assigneeId: 'all', status: 'all', industry: 'all' })
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editClient, setEditClient] = useState<Client | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 10

  const { toast } = useToast()
  const { confirm } = useConfirm()

  const fetchClients = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.type !== 'all') params.set('type', filters.type)
    if (filters.assigneeId !== 'all') params.set('assigneeId', filters.assigneeId)
    if (filters.status !== 'all') params.set('status', filters.status)
    if (filters.industry !== 'all') params.set('industry', filters.industry)
    if (search) params.set('q', search)

    fetch(`/api/clients?${params}`)
      .then(r => r.json()).then(d => { if (Array.isArray(d)) { setClients(d); setPage(1) } })
      .catch(() => toast('거래처 목록 불러오기 실패', 'error'))
      .finally(() => setLoading(false))
  }, [filters, search, toast])

  useEffect(() => { fetchClients() }, [fetchClients])
  useEffect(() => { fetch('/api/users').then(r => r.json()).then(setUsers) }, [])

  const handleFormSubmit = async (data: ClientFormData) => {
    setFormLoading(true)
    try {
      const url = editClient ? `/api/clients/${editClient.id}` : '/api/clients'
      const method = editClient ? 'PATCH' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)
      if (editClient) {
        setClients(prev => prev.map(c => c.id === editClient.id ? result : c))
        toast('거래처가 수정되었습니다.')
      } else {
        setClients(prev => [result, ...prev])
        toast('거래처가 추가되었습니다.')
      }
      setFormOpen(false); setEditClient(null)
    } catch (e: any) {
      toast(e.message || '저장 실패', 'error')
    } finally { setFormLoading(false) }
  }

  const handleDelete = async (id: string, name: string) => {
    const ok = await confirm({ title: '거래처 삭제', message: `${name}을(를) 삭제합니다. 연결된 신고건·서류도 함께 삭제됩니다.`, confirmLabel: '삭제', danger: true })
    if (!ok) return
    try {
      await fetch(`/api/clients/${id}`, { method: 'DELETE' })
      setClients(prev => prev.filter(c => c.id !== id))
      toast('거래처가 삭제되었습니다.')
    } catch { toast('삭제 실패', 'error') }
  }

  const stats = {
    total: clients.length + 2, // Demo: add inactive/suspended
    active: clients.filter(c => c.status === 'active').length,
    inactive: clients.filter(c => c.status !== 'active').length + 2,
    newMonth: 3,
  }

  const paged = clients.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages = Math.ceil(clients.length / PAGE_SIZE)
  const allSelected = paged.length > 0 && paged.every(c => selectedRows.includes(c.id))

  return (
    <PageShell onSearch={setSearch}>
      {/* Page head */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-ink" style={{ letterSpacing: '-0.5px' }}>거래처 관리</h1>
          <p className="text-sm text-ink-3 mt-0.5">
            총 {clients.length}개 거래처 · 법인 {clients.filter(c => c.type === 'corporate').length} · 개인 {clients.filter(c => c.type === 'individual').length} · 이번달 신규 {stats.newMonth}
          </p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-1.5 px-3.5 py-2 text-sm text-ink-2 border border-line rounded-lg hover:bg-panel-2"><Download size={14} />엑셀 다운로드</button>
          <button className="flex items-center gap-1.5 px-3.5 py-2 text-sm text-ink-2 border border-line rounded-lg hover:bg-panel-2"><Upload size={14} />엑셀 업로드</button>
          <button onClick={() => { setEditClient(null); setFormOpen(true) }}
            className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-brand rounded-lg hover:bg-[#2451c7] font-medium">
            <Plus size={15} />거래처 추가
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: '전체 거래처', dot: '#2d5fd9', value: clients.length, sub: `법인 ${clients.filter(c=>c.type==='corporate').length} · 개인 ${clients.filter(c=>c.type==='individual').length}` },
          { label: '활성 거래처', dot: '#12b76a', value: stats.active, sub: '이번달 신고 진행' },
          { label: '휴업·장기미제출', dot: '#f79009', value: stats.inactive, sub: '6개월 이상 미접촉' },
          { label: '이번달 신규', dot: '#667085', value: stats.newMonth, sub: '계약 등록' },
        ].map(card => (
          <div key={card.label} className="bg-panel rounded-xl p-4 border border-line shadow-card">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: card.dot }} />
              <span className="text-[13px] text-ink-3">{card.label}</span>
            </div>
            <div className="text-[28px] font-bold text-ink leading-none mb-1" style={{ letterSpacing: '-0.5px' }}>{card.value}</div>
            <div className="text-[12px] text-ink-3">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-panel border border-line rounded-xl px-3.5 py-3 flex items-center gap-3 mb-4 flex-wrap">
        {/* Type chips */}
        <div className="flex items-center gap-1.5">
          {['all', 'corporate', 'individual'].map(t => (
            <button key={t} onClick={() => setFilters(f => ({ ...f, type: t }))}
              className={cn('px-3 py-1.5 rounded-md text-sm font-medium border transition-colors',
                filters.type === t ? 'bg-ink text-white border-ink' : 'text-ink-3 border-line hover:border-line-2 hover:text-ink')}>
              {t === 'all' ? '전체' : t === 'corporate' ? '법인' : '개인'}
            </button>
          ))}
        </div>
        <div className="h-4 w-px bg-line" />
        <select value={filters.assigneeId} onChange={e => setFilters(f => ({ ...f, assigneeId: e.target.value }))}
          className="text-sm bg-panel border border-line rounded-md px-2.5 py-1.5 text-ink outline-none cursor-pointer hover:border-line-2">
          <option value="all">담당자 전체</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          className="text-sm bg-panel border border-line rounded-md px-2.5 py-1.5 text-ink outline-none cursor-pointer hover:border-line-2">
          <option value="all">상태 전체</option>
          <option value="active">활성</option>
          <option value="inactive">휴업중</option>
          <option value="suspended">계약종료</option>
        </select>
        <select value={filters.industry} onChange={e => setFilters(f => ({ ...f, industry: e.target.value }))}
          className="text-sm bg-panel border border-line rounded-md px-2.5 py-1.5 text-ink outline-none cursor-pointer hover:border-line-2">
          {INDUSTRIES.map(i => <option key={i} value={i}>{i === 'all' ? '전체 업종' : i}</option>)}
        </select>
        <button onClick={() => setFilters({ type: 'all', assigneeId: 'all', status: 'all', industry: 'all' })}
          className="flex items-center gap-1 px-2.5 py-1.5 text-sm text-ink-3 hover:text-ink rounded-md hover:bg-panel-2 ml-auto">
          <RotateCcw size={13} />필터 초기화
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64 bg-panel rounded-xl border border-line">
          <div className="flex items-center gap-2 text-ink-3"><Loader2 size={18} className="animate-spin" /><span className="text-sm">불러오는 중...</span></div>
        </div>
      ) : (
        <div className="bg-panel rounded-xl border border-line overflow-hidden">
          {selectedRows.length > 0 && (
            <div className="flex items-center gap-3 px-4 py-2.5 bg-brand-soft border-b border-line">
              <span className="text-sm text-brand font-medium">{selectedRows.length}건 선택됨</span>
              <button onClick={async () => {
                const ok = await confirm({ title: '일괄 삭제', message: `선택한 ${selectedRows.length}개를 삭제합니다.`, confirmLabel: '삭제', danger: true })
                if (!ok) return
                await Promise.all(selectedRows.map(id => fetch(`/api/clients/${id}`, { method: 'DELETE' })))
                setClients(prev => prev.filter(c => !selectedRows.includes(c.id)))
                setSelectedRows([])
                toast(`${selectedRows.length}건 삭제됨`)
              }} className="text-sm text-[#d92d20] hover:underline">선택 삭제</button>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-panel-2 border-b border-line">
                  <th className="w-10 px-3.5 py-3">
                    <input type="checkbox" checked={allSelected} onChange={() => setSelectedRows(allSelected ? [] : paged.map(c => c.id))}
                      className="w-4 h-4 rounded accent-brand cursor-pointer" />
                  </th>
                  {['거래처명', '사업자번호', '대표자', '업종', '담당자', '진행중', '계약일', '상태', ''].map(h => (
                    <th key={h} className="px-3.5 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-ink-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr><td colSpan={9} className="px-4 py-12 text-center text-sm text-ink-4">조건에 맞는 거래처가 없습니다.</td></tr>
                ) : paged.map(client => (
                  <tr key={client.id} className="border-b border-line last:border-0 hover:bg-[#fafbfc] group">
                    <td className="px-3.5 py-3.5">
                      <input type="checkbox" checked={selectedRows.includes(client.id)} onChange={() => setSelectedRows(p => p.includes(client.id) ? p.filter(i => i !== client.id) : [...p, client.id])}
                        className="w-4 h-4 rounded accent-brand cursor-pointer" />
                    </td>
                    <td className="px-3.5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-semibold flex-shrink-0', client.type === 'corporate' ? 'bg-brand-soft text-brand' : 'bg-[#dcfae6] text-[#067647]')}>
                          {client.type === 'corporate' ? '법인' : '개인'}
                        </span>
                        <div>
                          <div className="font-medium text-sm text-ink">{client.name}</div>
                          <div className="text-[11px] text-ink-3">{client.industry} · {client.region}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 text-sm text-ink-2 tabular-nums">{client.bizNo}</td>
                    <td className="px-3.5 py-3.5 text-sm text-ink">{client.representative}</td>
                    <td className="px-3.5 py-3.5 text-sm text-ink-2">{client.industry}</td>
                    <td className="px-3.5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-semibold" style={{ background: client.assigneeColor }}>
                          {client.assigneeName.charAt(0)}
                        </div>
                        <span className="text-sm text-ink">{client.assigneeName}</span>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 text-sm">
                      {client.activeFilingsCount > 0
                        ? <span className="text-brand font-medium">{client.activeFilingsCount}건</span>
                        : <span className="text-ink-4">—</span>}
                    </td>
                    <td className="px-3.5 py-3.5 text-sm text-ink-3 tabular-nums">{client.contractDate.replace(/-/g, '.')}</td>
                    <td className="px-3.5 py-3.5">
                      <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', STATUS_COLOR[client.status] ?? 'bg-panel-2 text-ink-3')}>
                        ● {STATUS_LABEL[client.status] ?? client.status}
                      </span>
                    </td>
                    <td className="px-3.5 py-3.5">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { setEditClient(client); setFormOpen(true) }}
                          className="w-7 h-7 flex items-center justify-center rounded hover:bg-brand-soft text-ink-4 hover:text-brand">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => handleDelete(client.id, client.name)}
                          className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#fee4e2] text-ink-4 hover:text-[#d92d20]">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-line">
              <span className="text-sm text-ink-3">총 {clients.length}건 중 {(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE, clients.length)} 표시</span>
              <div className="flex items-center gap-1">
                <button disabled={page === 1} onClick={() => setPage(p => p-1)}
                  className="w-8 h-8 flex items-center justify-center rounded text-sm text-ink-3 hover:bg-panel-2 disabled:opacity-40">‹</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={cn('w-8 h-8 flex items-center justify-center rounded text-sm', page === p ? 'bg-brand text-white' : 'text-ink-3 hover:bg-panel-2')}>{p}</button>
                ))}
                <button disabled={page === totalPages} onClick={() => setPage(p => p+1)}
                  className="w-8 h-8 flex items-center justify-center rounded text-sm text-ink-3 hover:bg-panel-2 disabled:opacity-40">›</button>
              </div>
            </div>
          )}
        </div>
      )}

      <ClientFormModal open={formOpen} client={editClient} users={users}
        onClose={() => { setFormOpen(false); setEditClient(null) }}
        onSubmit={handleFormSubmit} loading={formLoading} />
    </PageShell>
  )
}
