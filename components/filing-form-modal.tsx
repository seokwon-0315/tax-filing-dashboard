'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import { Filing, TaxType, TAX_TYPE_LABEL } from '@/lib/types'
import { cn } from '@/lib/utils'

export interface FilingFormData {
  clientName: string
  taxType: TaxType
  period: string
  legalDeadline: string
  internalDeadline: string
  assigneeId: string
  amount: string
  memo: string
}

const schema = z.object({
  clientName: z.string().min(1, '거래처명을 입력하세요'),
  taxType: z.enum(['vat', 'withholding', 'income', 'corporate'], { message: '세목을 선택하세요' }),
  period: z.string().regex(/^\d{4}-\d{2}$/, 'YYYY-MM 형식으로 입력하세요 (예: 2026-04)'),
  legalDeadline: z.string().min(1, '법정 마감일을 입력하세요'),
  internalDeadline: z.string().min(1, '내부 마감일을 입력하세요'),
  assigneeId: z.string().min(1, '담당자를 선택하세요'),
  amount: z.string().optional(),
  memo: z.string().optional(),
})

interface User {
  id: string
  name: string
  avatarColor: string
}

interface FilingFormModalProps {
  open: boolean
  filing?: Filing | null
  users: User[]
  onClose: () => void
  onSubmit: (data: FilingFormData) => Promise<void>
  loading?: boolean
}

const TAX_TYPES: TaxType[] = ['vat', 'withholding', 'income', 'corporate']

function Field({ label, error, children, required }: {
  label: string
  error?: string
  children: React.ReactNode
  required?: boolean
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1.5">
        {label}
        {required && <span className="text-[#d92d20] ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-[12px] text-[#d92d20]">{error}</p>}
    </div>
  )
}

const inputClass = 'w-full px-3 py-2 text-sm border border-line rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft transition-all placeholder:text-ink-4 bg-panel'
const inputErrorClass = 'border-[#d92d20] focus:border-[#d92d20] focus:ring-[#fee4e2]'

export default function FilingFormModal({
  open, filing, users, onClose, onSubmit, loading = false,
}: FilingFormModalProps) {
  const isEdit = !!filing

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FilingFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      clientName: '',
      taxType: 'vat',
      period: '2026-04',
      legalDeadline: '',
      internalDeadline: '',
      assigneeId: '',
      amount: '',
      memo: '',
    },
  })

  useEffect(() => {
    if (open) {
      if (filing) {
        reset({
          clientName: filing.clientName,
          taxType: filing.taxType,
          period: filing.period,
          legalDeadline: filing.legalDeadline,
          internalDeadline: filing.internalDeadline,
          assigneeId: filing.assigneeId,
          amount: filing.amount != null ? String(filing.amount) : '',
          memo: filing.memo,
        })
      } else {
        reset({
          clientName: '',
          taxType: 'vat',
          period: '2026-04',
          legalDeadline: '',
          internalDeadline: '',
          assigneeId: users[0]?.id ?? '',
          amount: '',
          memo: '',
        })
      }
    }
  }, [open, filing, users, reset])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4"
      style={{ background: 'rgba(16,24,40,0.45)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-panel rounded-xl shadow-xl w-full max-w-[560px] max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="text-base font-bold text-ink">
            {isEdit ? '신고건 수정' : '신고건 추가'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-panel-2 text-ink-3 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
        >
          {/* Client name */}
          <Field label="거래처명" error={errors.clientName?.message} required>
            <input
              {...register('clientName')}
              placeholder="(주)예시법인"
              className={cn(inputClass, errors.clientName && inputErrorClass)}
            />
          </Field>

          {/* Tax type + Period */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="세목" error={errors.taxType?.message} required>
              <select
                {...register('taxType')}
                className={cn(inputClass, 'cursor-pointer', errors.taxType && inputErrorClass)}
              >
                {TAX_TYPES.map((t) => (
                  <option key={t} value={t}>{TAX_TYPE_LABEL[t]}</option>
                ))}
              </select>
            </Field>
            <Field label="신고기간" error={errors.period?.message} required>
              <input
                {...register('period')}
                placeholder="2026-04"
                className={cn(inputClass, errors.period && inputErrorClass)}
              />
            </Field>
          </div>

          {/* Deadlines */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="법정 마감일" error={errors.legalDeadline?.message} required>
              <input
                type="date"
                {...register('legalDeadline')}
                className={cn(inputClass, errors.legalDeadline && inputErrorClass)}
              />
            </Field>
            <Field label="내부 마감일" error={errors.internalDeadline?.message} required>
              <input
                type="date"
                {...register('internalDeadline')}
                className={cn(inputClass, errors.internalDeadline && inputErrorClass)}
              />
            </Field>
          </div>

          {/* Assignee */}
          <Field label="담당자" error={errors.assigneeId?.message} required>
            <select
              {...register('assigneeId')}
              className={cn(inputClass, 'cursor-pointer', errors.assigneeId && inputErrorClass)}
            >
              <option value="">담당자 선택</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </Field>

          {/* Amount */}
          <Field label="납부 예상 세액 (원)" error={errors.amount?.message}>
            <input
              type="number"
              {...register('amount')}
              placeholder="예: 4200000"
              min={0}
              className={cn(inputClass, errors.amount && inputErrorClass)}
            />
          </Field>

          {/* Memo */}
          <Field label="메모" error={errors.memo?.message}>
            <textarea
              {...register('memo')}
              rows={3}
              placeholder="특이사항, 주의사항 등..."
              className={cn(inputClass, 'resize-none')}
            />
          </Field>
        </form>

        {/* Footer */}
        <div className="flex gap-2 justify-end px-6 py-4 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-ink-2 border border-line rounded-lg hover:bg-panel-2 transition-colors disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="submit"
            form="filing-form"
            disabled={loading}
            onClick={handleSubmit(onSubmit)}
            className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-[#2451c7] transition-colors disabled:opacity-50"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {isEdit ? '저장' : '추가'}
          </button>
        </div>
      </div>
    </div>
  )
}
