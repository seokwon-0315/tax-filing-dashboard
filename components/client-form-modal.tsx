'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ClientFormData {
  name: string
  bizNo: string
  representative: string
  industry: string
  type: 'corporate' | 'individual'
  assigneeId: string
  contractDate: string
  status: 'active' | 'inactive' | 'suspended'
  region: string
}

const schema = z.object({
  name: z.string().min(1, '거래처명을 입력하세요'),
  bizNo: z.string().min(1, '사업자번호를 입력하세요'),
  representative: z.string().min(1, '대표자를 입력하세요'),
  industry: z.string().min(1, '업종을 입력하세요'),
  type: z.enum(['corporate', 'individual']),
  assigneeId: z.string().min(1, '담당자를 선택하세요'),
  contractDate: z.string().min(1, '계약일을 선택하세요'),
  status: z.enum(['active', 'inactive', 'suspended']),
  region: z.string().optional(),
})

interface User { id: string; name: string }
interface ClientData { id?: string; name?: string; bizNo?: string; representative?: string; industry?: string; type?: string; assigneeId?: string; contractDate?: string; status?: string; region?: string }

const inputCls = 'w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft transition-all placeholder:text-ink-4 bg-panel'
const errorCls = 'border-[#d92d20] focus:border-[#d92d20]'

const INDUSTRIES = ['제조업', '도소매', '서비스업', '음식점', 'IT/소프트웨어', '건설업', '의료/보건', '교육', '기타']

function Field({ label, error, children, required }: { label: string; error?: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1.5">
        {label}{required && <span className="text-[#d92d20] ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-[12px] text-[#d92d20]">{error}</p>}
    </div>
  )
}

export default function ClientFormModal({
  open, client, users, onClose, onSubmit, loading = false,
}: {
  open: boolean
  client?: ClientData | null
  users: User[]
  onClose: () => void
  onSubmit: (data: ClientFormData) => Promise<void>
  loading?: boolean
}) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ClientFormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', bizNo: '', representative: '', industry: '', type: 'corporate', assigneeId: '', contractDate: '', status: 'active', region: '' },
  })

  useEffect(() => {
    if (!open) return
    if (client) {
      reset({
        name: client.name ?? '', bizNo: client.bizNo ?? '', representative: client.representative ?? '',
        industry: client.industry ?? '', type: (client.type as any) ?? 'corporate',
        assigneeId: client.assigneeId ?? '', contractDate: client.contractDate ?? '',
        status: (client.status as any) ?? 'active', region: client.region ?? '',
      })
    } else {
      reset({ name: '', bizNo: '', representative: '', industry: '', type: 'corporate', assigneeId: users[0]?.id ?? '', contractDate: '', status: 'active', region: '' })
    }
  }, [open, client, users, reset])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4" style={{ background: 'rgba(16,24,40,0.45)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-panel rounded-xl shadow-xl w-full max-w-[560px] max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="text-base font-bold text-ink">{client?.id ? '거래처 수정' : '거래처 추가'}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-panel-2 text-ink-3">
            <X size={16} />
          </button>
        </div>

        <form className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="거래처명" error={errors.name?.message} required>
              <input {...register('name')} placeholder="(주)예시법인" className={cn(inputCls, errors.name && errorCls)} />
            </Field>
            <Field label="사업자번호" error={errors.bizNo?.message} required>
              <input {...register('bizNo')} placeholder="000-00-00000" className={cn(inputCls, errors.bizNo && errorCls)} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="대표자" error={errors.representative?.message} required>
              <input {...register('representative')} placeholder="홍길동" className={cn(inputCls, errors.representative && errorCls)} />
            </Field>
            <Field label="업종" error={errors.industry?.message} required>
              <select {...register('industry')} className={cn(inputCls, 'cursor-pointer', errors.industry && errorCls)}>
                <option value="">선택</option>
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="유형" error={errors.type?.message} required>
              <select {...register('type')} className={cn(inputCls, 'cursor-pointer')}>
                <option value="corporate">법인</option>
                <option value="individual">개인</option>
              </select>
            </Field>
            <Field label="지역" error={errors.region?.message}>
              <input {...register('region')} placeholder="서울 강남" className={inputCls} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="담당자" error={errors.assigneeId?.message} required>
              <select {...register('assigneeId')} className={cn(inputCls, 'cursor-pointer', errors.assigneeId && errorCls)}>
                <option value="">선택</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </Field>
            <Field label="계약일" error={errors.contractDate?.message} required>
              <input type="date" {...register('contractDate')} className={cn(inputCls, errors.contractDate && errorCls)} />
            </Field>
          </div>

          <Field label="상태">
            <select {...register('status')} className={cn(inputCls, 'cursor-pointer')}>
              <option value="active">활성</option>
              <option value="inactive">휴업중</option>
              <option value="suspended">계약종료</option>
            </select>
          </Field>
        </form>

        <div className="flex gap-2 justify-end px-6 py-4 border-t border-line">
          <button type="button" onClick={onClose} disabled={loading} className="px-4 py-2 text-sm font-medium text-ink-2 border border-line rounded-lg hover:bg-panel-2">취소</button>
          <button disabled={loading} onClick={handleSubmit(onSubmit)} className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-[#2451c7] disabled:opacity-50">
            {loading && <Loader2 size={14} className="animate-spin" />}
            {client?.id ? '저장' : '추가'}
          </button>
        </div>
      </div>
    </div>
  )
}
