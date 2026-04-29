'use client'

import { useState, useEffect, useCallback } from 'react'
import PageShell from '@/components/page-shell'
import { useToast } from '@/components/toast'
import { useConfirm } from '@/components/confirm-dialog'
import { useForm } from 'react-hook-form'
import { cn } from '@/lib/utils'
import { Plus, BalanceScale, Pencil, X, Loader2, Star } from 'lucide-react'

interface TeamMember {
  id: string; name: string; role: string; email: string; avatarColor: string
  avgProcessingDays: number; rating: number; clientCount: number
  workingCount: number; submittedCount: number; delayRate: number; workloadPct: number
}

const ROLE_LABEL: Record<string, string> = { admin: '관리자', accountant: '세무사', staff: '직원' }
const ROLE_COLOR: Record<string, string> = { admin: 'bg-[#fee4e2] text-[#d92d20]', accountant: 'bg-brand-soft text-brand', staff: 'bg-[#eaecf0] text-[#667085]' }

function WorkloadBar({ pct }: { pct: number }) {
  const color = pct >= 85 ? '#d92d20' : pct >= 60 ? '#f79009' : '#2d5fd9'
  const label = pct >= 85 ? '높음' : pct >= 60 ? '보통' : '여유'
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[12px] text-ink-3">업무 부하</span>
        <span className="text-[12px] font-semibold" style={{ color }}>{label} {pct}%</span>
      </div>
      <div className="h-1.5 bg-panel-2 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

function EditModal({ member, onClose, onSave }: { member: TeamMember; onClose: () => void; onSave: (data: Partial<TeamMember>) => Promise<void> }) {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit } = useForm({ defaultValues: { name: member.name, role: member.role, email: member.email } })

  const onSubmit = async (data: any) => {
    setLoading(true)
    await onSave(data)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4" style={{ background: 'rgba(16,24,40,0.45)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-panel rounded-xl shadow-xl w-full max-w-[400px]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="text-base font-bold text-ink">담당자 수정</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-panel-2 text-ink-3"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1.5">이름</label>
            <input {...register('name')} className="w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1.5">이메일</label>
            <input {...register('email')} className="w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1.5">역할</label>
            <select {...register('role')} className="w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand cursor-pointer">
              <option value="admin">관리자</option>
              <option value="accountant">세무사</option>
              <option value="staff">직원</option>
            </select>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium border border-line rounded-lg hover:bg-panel-2">취소</button>
            <button type="submit" disabled={loading} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-[#2451c7] disabled:opacity-50">
              {loading && <Loader2 size={13} className="animate-spin" />}저장
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [editMember, setEditMember] = useState<TeamMember | null>(null)
  const { toast } = useToast()
  const { confirm } = useConfirm()

  const fetchMembers = useCallback(() => {
    setLoading(true)
    fetch('/api/users').then(r => r.json()).then(d => { if (Array.isArray(d)) setMembers(d) })
      .catch(() => toast('담당자 목록 불러오기 실패', 'error')).finally(() => setLoading(false))
  }, [toast])

  useEffect(() => { fetchMembers() }, [fetchMembers])

  const handleSave = async (data: Partial<TeamMember>) => {
    if (!editMember) return
    try {
      const res = await fetch(`/api/users/${editMember.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      setMembers(prev => prev.map(m => m.id === editMember.id ? { ...m, ...data } : m))
      toast('수정되었습니다.')
      setEditMember(null)
    } catch { toast('수정 실패', 'error') }
  }

  const handleDelete = async (m: TeamMember) => {
    const ok = await confirm({ title: '직원 삭제', message: `${m.name}을(를) 삭제합니다. 담당 신고건 재배분이 필요합니다.`, confirmLabel: '삭제', danger: true })
    if (!ok) return
    try {
      await fetch(`/api/users/${m.id}`, { method: 'DELETE' })
      setMembers(prev => prev.filter(x => x.id !== m.id))
      toast('삭제되었습니다.')
    } catch { toast('삭제 실패', 'error') }
  }

  if (loading) return (
    <PageShell>
      <div className="flex items-center justify-center h-64"><Loader2 size={24} className="animate-spin text-ink-3" /></div>
    </PageShell>
  )

  const avgClients = members.length ? (members.reduce((s, m) => s + m.clientCount, 0) / members.length).toFixed(1) : 0
  const totalWorking = members.reduce((s, m) => s + m.workingCount, 0)

  return (
    <PageShell>
      {/* Page head */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-ink" style={{ letterSpacing: '-0.5px' }}>담당자 · 업무 분배</h1>
          <p className="text-sm text-ink-3 mt-0.5">총 {members.length}명 · 이번달 전체 {totalWorking}건 진행 · 담당자당 평균 {avgClients}건</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-1.5 px-3.5 py-2 text-sm text-ink-2 border border-line rounded-lg hover:bg-panel-2">
            <span className="text-base">⚖</span> 자동 재분배
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-brand rounded-lg hover:bg-[#2451c7] font-medium">
            <Plus size={15} /> 직원 초대
          </button>
        </div>
      </div>

      {/* Team cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {members.map(m => (
          <div key={m.id} className="bg-panel rounded-xl border border-line p-5 shadow-card">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0" style={{ background: m.avatarColor }}>
                  {m.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm text-ink">{m.name}</span>
                    <span className={cn('px-1.5 py-0.5 text-[10px] font-semibold rounded', ROLE_COLOR[m.role] ?? 'bg-panel-2 text-ink-3')}>
                      {ROLE_LABEL[m.role] ?? m.role}
                    </span>
                  </div>
                  <div className="text-[12px] text-ink-3">{m.email}</div>
                </div>
              </div>
              <button onClick={() => setEditMember(m)} className="w-7 h-7 flex items-center justify-center rounded hover:bg-panel-2 text-ink-4">
                <Pencil size={13} />
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 mb-4 p-3 bg-panel-2 rounded-lg">
              {[
                { label: '담당거래처', value: m.clientCount },
                { label: '진행중', value: m.workingCount },
                { label: '긴급', value: m.delayRate > 5 ? Math.ceil(m.workingCount * m.delayRate / 100) : 0, color: m.delayRate > 5 ? '#d92d20' : m.delayRate > 2 ? '#f79009' : undefined },
              ].map(stat => (
                <div key={stat.label} className="text-center">
                  <div className="text-[20px] font-bold" style={{ color: stat.color ?? '#1b1f27' }}>{stat.value}</div>
                  <div className="text-[10px] text-ink-3 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            <WorkloadBar pct={m.workloadPct} />

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-line">
              <div className="flex items-center gap-1 text-[12px] text-ink-3">
                <Star size={12} className="text-[#f79009]" fill="#f79009" />
                <span className="font-semibold text-ink">{m.rating}</span>
                <span>/ 5</span>
              </div>
              <div className="text-[12px] text-ink-3">평균 {m.avgProcessingDays}일 처리</div>
            </div>
          </div>
        ))}
      </div>

      {/* Performance table */}
      <div className="bg-panel rounded-xl border border-line overflow-hidden">
        <div className="px-5 py-4 border-b border-line">
          <h2 className="text-[15px] font-semibold text-ink">이번 달 실적 상세</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-panel-2 border-b border-line">
              {['담당자', '직책', '담당 거래처', '진행중', '이번달 제출', '평균 처리일', '지연율', '고객 만족도', '권한', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-ink-3 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.map(m => (
              <tr key={m.id} className="border-b border-line last:border-0 hover:bg-[#fafbfc] group">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold" style={{ background: m.avatarColor }}>
                      {m.name.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-ink">{m.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-sm text-ink-2">{m.role === 'admin' ? '대표세무사' : m.role === 'accountant' ? '세무대리인' : '경리보조'}</td>
                <td className="px-4 py-3.5 text-sm text-ink tabular-nums">{m.clientCount}</td>
                <td className="px-4 py-3.5 text-sm text-ink tabular-nums">{m.workingCount}</td>
                <td className="px-4 py-3.5 text-sm text-ink tabular-nums">{m.submittedCount}</td>
                <td className="px-4 py-3.5 text-sm text-ink tabular-nums">{m.avgProcessingDays}일</td>
                <td className="px-4 py-3.5">
                  <span className={cn('flex items-center gap-1 text-sm font-medium', m.delayRate <= 3 ? 'text-[#067647]' : m.delayRate <= 7 ? 'text-[#b54708]' : 'text-[#d92d20]')}>
                    ● {m.delayRate}%
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1 text-sm">
                    <Star size={13} className="text-[#f79009]" fill="#f79009" />
                    <span className="font-medium text-ink">{m.rating}</span>
                    <span className="text-ink-3">/ 5</span>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className={cn('px-2 py-0.5 rounded text-[11px] font-semibold', ROLE_COLOR[m.role] ?? 'bg-panel-2 text-ink-3')}>
                    {m.role === 'admin' ? '전체 관리자' : m.role === 'accountant' ? '일반 담당자' : '제한 (조회만)'}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                    <button onClick={() => setEditMember(m)} className="w-7 h-7 flex items-center justify-center rounded hover:bg-brand-soft text-ink-4 hover:text-brand"><Pencil size={13} /></button>
                    <button onClick={() => handleDelete(m)} className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#fee4e2] text-ink-4 hover:text-[#d92d20]"><X size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editMember && <EditModal member={editMember} onClose={() => setEditMember(null)} onSave={handleSave} />}
    </PageShell>
  )
}
