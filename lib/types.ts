export type TaxType = 'vat' | 'withholding' | 'income' | 'corporate'
export type FilingStatus = 'requested' | 'received' | 'drafting' | 'reviewing' | 'submitted'
export type ViewType = 'table' | 'kanban' | 'calendar'
export type UserRole = 'admin' | 'accountant' | 'staff'

export interface User {
  id: string
  name: string
  role: UserRole
  email: string
  avatarColor: string
}

export interface Filing {
  id: string
  clientId: string | null
  clientName: string
  taxType: TaxType
  period: string
  status: FilingStatus
  legalDeadline: string   // YYYY-MM-DD
  internalDeadline: string
  assigneeId: string
  assigneeName: string
  assigneeColor: string
  amount: number | null
  memo: string
  commentCount: number
  attachmentCount: number
  isDelayed: boolean
}

// Per-taxType step labels (same status keys, different display labels)
export const WITHHOLDING_STEPS: { key: FilingStatus; label: string }[] = [
  { key: 'requested', label: '작성' },
  { key: 'received',  label: '마감' },
  { key: 'drafting',  label: '신고' },
  { key: 'reviewing', label: '송부' },
  { key: 'submitted', label: '납부' },
]

export const DEFAULT_STEPS: { key: FilingStatus; label: string }[] = [
  { key: 'requested', label: '요청' },
  { key: 'received',  label: '수령' },
  { key: 'drafting',  label: '작성' },
  { key: 'reviewing', label: '검토' },
  { key: 'submitted', label: '제출' },
]

export interface SummaryStats {
  urgent: number
  noReceipt: number
  working: number
  done: number
  totalAmount: number
}

export interface FilingListState {
  view: ViewType
  filters: {
    taxType: 'all' | TaxType
    assigneeId: string
    period: string
    statusFilter: 'urgent' | 'noreceipt' | 'working' | 'done' | null
    search: string
  }
  selectedRows: string[]
}

export const TAX_TYPE_LABEL: Record<TaxType | 'all', string> = {
  all: '전체',
  vat: '부가세',
  withholding: '원천세',
  income: '종소세',
  corporate: '법인세',
}

export const STATUS_LABEL: Record<FilingStatus, string> = {
  requested: '서류요청',
  received: '수령',
  drafting: '작성중',
  reviewing: '검토',
  submitted: '제출완료',
}

export const STATUS_STEP: Record<FilingStatus, number> = {
  requested: 1,
  received: 2,
  drafting: 3,
  reviewing: 4,
  submitted: 5,
}

export const STAGE_COLORS: Record<FilingStatus, string> = {
  requested: '#667085',
  received: '#3b9afa',
  drafting: '#f79009',
  reviewing: '#7a5af8',
  submitted: '#12b76a',
}
