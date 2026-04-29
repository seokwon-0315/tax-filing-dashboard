'use client'

import { useState, useEffect, useCallback } from 'react'
import PageShell from '@/components/page-shell'
import { useToast } from '@/components/toast'
import { useConfirm } from '@/components/confirm-dialog'
import { cn } from '@/lib/utils'
import { Plus, Upload, FolderPlus, Link, LayoutGrid, List, Trash2, Check, X, Loader2 } from 'lucide-react'

interface Doc {
  id: string; fileName: string; fileType: string; fileSize: number
  clientId: string; clientName: string; folder: string; category: string
  status: string; uploadedAt: string
}
interface Client { id: string; name: string }

const FILE_ICON: Record<string, string> = { pdf: '📄', xls: '📊', img: '🖼', hwp: '📝' }
const FILE_COLOR: Record<string, { bg: string; text: string }> = {
  pdf: { bg: 'linear-gradient(135deg,#fef0c7,#fef8e7)', text: '#b54708' },
  xls: { bg: 'linear-gradient(135deg,#dcfae6,#f0faf3)', text: '#067647' },
  img: { bg: 'linear-gradient(135deg,#e7efff,#f3f7ff)', text: '#2d5fd9' },
  hwp: { bg: 'linear-gradient(135deg,#fee4e2,#feeded)', text: '#d92d20' },
}
const STATUS_LABEL: Record<string, string> = { pending: '검토 대기', approved: '승인', rejected: '반려' }
const STATUS_COLOR: Record<string, string> = {
  pending: 'bg-[#fef0c7] text-[#b54708]',
  approved: 'bg-[#dcfae6] text-[#067647]',
  rejected: 'bg-[#fee4e2] text-[#d92d20]',
}

const FOLDERS = ['전체 파일', '부가세', '원천세', '종소세', '법인세', '기타']
const CATEGORIES = ['all', '세금계산서', '영수증', '급여대장', '계약서', '기타']

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`
  return `${Math.round(bytes / 1024)}KB`
}

function UploadModal({ clients, onClose, onSubmit }: { clients: Client[]; onClose: () => void; onSubmit: (data: any) => Promise<void> }) {
  const [form, setForm] = useState({ fileName: '', fileType: 'pdf', clientId: '', folder: '부가세', category: '세금계산서' })
  const [loading, setLoading] = useState(false)
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4" style={{ background: 'rgba(16,24,40,0.45)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-panel rounded-xl shadow-xl w-full max-w-[460px]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="text-base font-bold text-ink">파일 업로드</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded hover:bg-panel-2 text-ink-3"><X size={16} /></button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1.5">파일명 <span className="text-[#d92d20]">*</span></label>
            <input value={form.fileName} onChange={e => set('fileName', e.target.value)}
              placeholder="한빛전자_세금계산서_1기.pdf"
              className="w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">파일 형식</label>
              <select value={form.fileType} onChange={e => set('fileType', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand cursor-pointer">
                {['pdf', 'xls', 'img', 'hwp'].map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">거래처 <span className="text-[#d92d20]">*</span></label>
              <select value={form.clientId} onChange={e => set('clientId', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand cursor-pointer">
                <option value="">선택</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">폴더</label>
              <select value={form.folder} onChange={e => set('folder', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand cursor-pointer">
                {FOLDERS.slice(1).map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">분류</label>
              <select value={form.category} onChange={e => set('category', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand cursor-pointer">
                {CATEGORIES.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          {/* Fake drag zone */}
          <div className="border-2 border-dashed border-line rounded-xl p-6 text-center bg-panel-2 cursor-pointer hover:border-brand transition-colors">
            <Upload size={24} className="mx-auto mb-2 text-ink-4" />
            <p className="text-sm text-ink-3">파일을 드래그하거나 클릭하여 업로드</p>
            <p className="text-[12px] text-ink-4 mt-1">PDF, XLS, IMG, HWP · 최대 50MB</p>
          </div>
        </div>
        <div className="flex gap-2 justify-end px-6 py-4 border-t border-line">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-line rounded-lg hover:bg-panel-2">취소</button>
          <button disabled={loading || !form.fileName || !form.clientId}
            onClick={async () => { setLoading(true); await onSubmit(form); setLoading(false) }}
            className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-[#2451c7] disabled:opacity-50">
            {loading && <Loader2 size={13} className="animate-spin" />} 업로드
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<Doc[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [selectedFolder, setSelectedFolder] = useState('전체 파일')
  const [category, setCategory] = useState('all')
  const [uploadOpen, setUploadOpen] = useState(false)
  const { toast } = useToast()
  const { confirm } = useConfirm()

  const fetchDocs = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (selectedFolder !== '전체 파일') params.set('folder', selectedFolder)
    if (category !== 'all') params.set('category', category)
    fetch(`/api/documents?${params}`).then(r => r.json()).then(d => { if (Array.isArray(d)) setDocs(d) })
      .catch(() => toast('서류 목록 불러오기 실패', 'error')).finally(() => setLoading(false))
  }, [selectedFolder, category, toast])

  useEffect(() => { fetchDocs() }, [fetchDocs])
  useEffect(() => { fetch('/api/clients').then(r => r.json()).then(d => { if (Array.isArray(d)) setClients(d) }) }, [])

  const handleUpload = async (data: any) => {
    try {
      const res = await fetch('/api/documents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)
      setDocs(prev => [result, ...prev])
      toast('파일이 업로드되었습니다.')
      setUploadOpen(false)
    } catch { toast('업로드 실패', 'error') }
  }

  const handleApprove = async (id: string, status: string) => {
    try {
      await fetch(`/api/documents/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
      setDocs(prev => prev.map(d => d.id === id ? { ...d, status } : d))
      toast(status === 'approved' ? '승인되었습니다.' : '반려되었습니다.')
    } catch { toast('처리 실패', 'error') }
  }

  const handleDelete = async (id: string, name: string) => {
    const ok = await confirm({ title: '파일 삭제', message: `${name}을(를) 삭제합니다.`, confirmLabel: '삭제', danger: true })
    if (!ok) return
    try {
      await fetch(`/api/documents/${id}`, { method: 'DELETE' })
      setDocs(prev => prev.filter(d => d.id !== id))
      toast('삭제되었습니다.')
    } catch { toast('삭제 실패', 'error') }
  }

  const folderCounts = FOLDERS.reduce((acc, f) => {
    acc[f] = f === '전체 파일' ? docs.length : docs.filter(d => d.folder === f).length
    return acc
  }, {} as Record<string, number>)

  const totalSize = docs.reduce((s, d) => s + d.fileSize, 0)
  const pendingCount = docs.filter(d => d.status === 'pending').length
  const rejectedCount = docs.filter(d => d.status === 'rejected').length

  return (
    <PageShell>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-ink" style={{ letterSpacing: '-0.5px' }}>서류함</h1>
          <p className="text-sm text-ink-3 mt-0.5">전체 {docs.length}개 파일 · 이번달 수령 {docs.filter(d => d.uploadedAt >= new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]).length}개 · {formatSize(totalSize)}</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-1.5 px-3.5 py-2 text-sm text-ink-2 border border-line rounded-lg hover:bg-panel-2"><FolderPlus size={14} />새 폴더</button>
          <button className="flex items-center gap-1.5 px-3.5 py-2 text-sm text-ink-2 border border-line rounded-lg hover:bg-panel-2"><Link size={14} />요청 링크 생성</button>
          <button onClick={() => setUploadOpen(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-brand rounded-lg hover:bg-[#2451c7] font-medium">
            <Upload size={15} />파일 업로드
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: '전체 파일', dot: '#2d5fd9', value: docs.length, sub: formatSize(totalSize) + ' 사용중' },
          { label: '이번달 수령', dot: '#12b76a', value: docs.filter(d => d.uploadedAt >= new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]).length, sub: '전월 대비 +24' },
          { label: '대기중 요청', dot: '#f79009', value: pendingCount, sub: '거래처 서류 대기' },
          { label: '반려', dot: '#d92d20', value: rejectedCount, sub: '재요청 필요' },
        ].map(card => (
          <div key={card.label} className="bg-panel rounded-xl p-4 border border-line shadow-card">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="w-2 h-2 rounded-full" style={{ background: card.dot }} />
              <span className="text-[13px] text-ink-3">{card.label}</span>
            </div>
            <div className="text-[28px] font-bold text-ink leading-none mb-1" style={{ letterSpacing: '-0.5px' }}>{card.value}</div>
            <div className="text-[12px] text-ink-3">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Main layout: folder tree + content */}
      <div className="flex gap-4">
        {/* Folder tree */}
        <div className="w-[220px] flex-shrink-0 bg-panel rounded-xl border border-line p-3">
          <div className="text-[11px] text-ink-4 uppercase font-semibold px-2 py-1.5 mb-1">폴더</div>
          {FOLDERS.map(f => (
            <button key={f} onClick={() => setSelectedFolder(f)}
              className={cn('w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm text-left transition-colors mb-0.5',
                selectedFolder === f ? 'bg-brand-soft text-brand font-semibold' : 'text-ink-2 hover:bg-panel-2')}>
              <span className="flex items-center gap-2">
                <span>{f === '전체 파일' ? '📁' : '📂'}</span>
                {f}
              </span>
              <span className={cn('text-[11px] font-semibold px-1.5 py-0.5 rounded-full',
                selectedFolder === f ? 'bg-brand text-white' : 'bg-panel-2 text-ink-3')}>
                {folderCounts[f] ?? 0}
              </span>
            </button>
          ))}

          <div className="text-[11px] text-ink-4 uppercase font-semibold px-2 py-1.5 mt-3 mb-1">상태</div>
          {[
            { label: '검토 대기', count: docs.filter(d => d.status === 'pending').length, color: '#f79009' },
            { label: '반려', count: docs.filter(d => d.status === 'rejected').length, color: '#d92d20' },
            { label: '승인', count: docs.filter(d => d.status === 'approved').length, color: '#12b76a' },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between px-2.5 py-1.5 text-sm text-ink-2">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="text-[12px] text-ink-3">{s.count}</span>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Filter + view toggle */}
          <div className="bg-panel border border-line rounded-xl px-3.5 py-3 flex items-center gap-3 mb-4 flex-wrap">
            <div className="flex items-center gap-1.5">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)}
                  className={cn('px-3 py-1.5 rounded-md text-sm font-medium border transition-colors',
                    category === c ? 'bg-ink text-white border-ink' : 'text-ink-3 border-line hover:border-line-2 hover:text-ink')}>
                  {c === 'all' ? '전체' : c}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-1 bg-panel-2 rounded-md p-1">
              <button onClick={() => setView('grid')} className={cn('w-7 h-7 flex items-center justify-center rounded', view === 'grid' ? 'bg-panel shadow-card' : 'text-ink-3')}>
                <LayoutGrid size={14} />
              </button>
              <button onClick={() => setView('list')} className={cn('w-7 h-7 flex items-center justify-center rounded', view === 'list' ? 'bg-panel shadow-card' : 'text-ink-3')}>
                <List size={14} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48 bg-panel rounded-xl border border-line">
              <Loader2 size={20} className="animate-spin text-ink-3" />
            </div>
          ) : docs.length === 0 ? (
            <div className="flex items-center justify-center h-48 bg-panel rounded-xl border border-line text-sm text-ink-4">파일이 없습니다.</div>
          ) : view === 'grid' ? (
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
              {docs.map(doc => {
                const colors = FILE_COLOR[doc.fileType] ?? { bg: '#f2f4f7', text: '#667085' }
                return (
                  <div key={doc.id} className="bg-panel border border-line rounded-xl overflow-hidden hover:shadow-lg transition-all group cursor-pointer">
                    {/* Thumbnail */}
                    <div className="h-20 flex items-center justify-center text-3xl" style={{ background: colors.bg }}>
                      <span>{FILE_ICON[doc.fileType] ?? '📄'}</span>
                    </div>
                    <div className="p-3">
                      <div className="text-[12px] font-medium text-ink truncate mb-1" title={doc.fileName}>{doc.fileName}</div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-ink-3 truncate">{doc.clientName}</span>
                        <span className="text-[11px] text-ink-4">{doc.uploadedAt.slice(5).replace('-', '/')}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-semibold', STATUS_COLOR[doc.status])}>
                          {STATUS_LABEL[doc.status]}
                        </span>
                        <button onClick={() => handleDelete(doc.id, doc.fileName)}
                          className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#fee4e2] text-ink-4 hover:text-[#d92d20] opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="bg-panel rounded-xl border border-line overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-panel-2 border-b border-line">
                    {['파일명', '거래처', '분류', '폴더', '크기', '업로드일', '상태', ''].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wide text-ink-3 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {docs.map(doc => {
                    const colors = FILE_COLOR[doc.fileType] ?? { bg: '#f2f4f7', text: '#667085' }
                    return (
                      <tr key={doc.id} className="border-b border-line last:border-0 hover:bg-[#fafbfc] group">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{FILE_ICON[doc.fileType] ?? '📄'}</span>
                            <span className="text-sm font-medium text-ink">{doc.fileName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-sm text-ink-2">{doc.clientName}</td>
                        <td className="px-4 py-3.5 text-sm text-ink-2">{doc.category}</td>
                        <td className="px-4 py-3.5 text-sm text-ink-3">{doc.folder}</td>
                        <td className="px-4 py-3.5 text-sm text-ink-3 tabular-nums">{formatSize(doc.fileSize)}</td>
                        <td className="px-4 py-3.5 text-sm text-ink-3 tabular-nums">{doc.uploadedAt}</td>
                        <td className="px-4 py-3.5">
                          <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold', STATUS_COLOR[doc.status])}>{STATUS_LABEL[doc.status]}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                            {doc.status === 'pending' && <>
                              <button onClick={() => handleApprove(doc.id, 'approved')} className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#dcfae6] text-ink-4 hover:text-[#067647]" title="승인"><Check size={13} /></button>
                              <button onClick={() => handleApprove(doc.id, 'rejected')} className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#fee4e2] text-ink-4 hover:text-[#d92d20]" title="반려"><X size={13} /></button>
                            </>}
                            <button onClick={() => handleDelete(doc.id, doc.fileName)} className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#fee4e2] text-ink-4 hover:text-[#d92d20]"><Trash2 size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {uploadOpen && <UploadModal clients={clients} onClose={() => setUploadOpen(false)} onSubmit={handleUpload} />}
    </PageShell>
  )
}
