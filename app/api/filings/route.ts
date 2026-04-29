import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const createSchema = z.object({
  clientName: z.string().min(1),
  taxType: z.enum(['vat', 'withholding', 'income', 'corporate']),
  period: z.string().regex(/^\d{4}-\d{2}$/),
  legalDeadline: z.string(),
  internalDeadline: z.string(),
  assigneeId: z.string().min(1),
  amount: z.number().nullable().optional(),
  memo: z.string().optional(),
})

function toFiling(f: any) {
  return {
    id: f.id,
    clientId: f.clientId ?? null,
    clientName: f.clientName,
    taxType: f.taxType,
    period: f.period,
    status: f.status,
    legalDeadline: f.legalDeadline.toISOString().split('T')[0],
    internalDeadline: f.internalDeadline.toISOString().split('T')[0],
    assigneeId: f.assigneeId,
    assigneeName: f.assignee.name,
    assigneeColor: f.assignee.avatarColor,
    amount: f.amount,
    memo: f.memo,
    commentCount: f.commentCount,
    attachmentCount: f.attachmentCount,
    isDelayed: f.isDelayed,
    createdAt: f.createdAt,
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const taxType = searchParams.get('taxType')
    const assigneeId = searchParams.get('assigneeId')
    const period = searchParams.get('period')
    const search = searchParams.get('q')
    const statusFilter = searchParams.get('statusFilter')
    const today = new Date()

    const where: any = {}

    if (taxType && taxType !== 'all') where.taxType = taxType
    if (assigneeId && assigneeId !== 'all') where.assigneeId = assigneeId
    if (period) where.period = period
    if (search) where.clientName = { contains: search }

    if (statusFilter === 'urgent') {
      const threeDaysLater = new Date(today)
      threeDaysLater.setDate(today.getDate() + 3)
      threeDaysLater.setHours(23, 59, 59, 999)
      where.legalDeadline = { gte: today, lte: threeDaysLater }
      where.status = { not: 'submitted' }
    } else if (statusFilter === 'noreceipt') {
      where.status = 'requested'
    } else if (statusFilter === 'working') {
      where.status = { in: ['drafting', 'reviewing'] }
    } else if (statusFilter === 'done') {
      where.status = 'submitted'
    }

    const filings = await prisma.filing.findMany({
      where,
      include: { assignee: true },
      orderBy: { legalDeadline: 'asc' },
    })

    return NextResponse.json(filings.map(toFiling))
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: '신고건 목록을 불러오지 못했습니다.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = createSchema.parse(body)

    const filing = await prisma.filing.create({
      data: {
        clientName: data.clientName,
        taxType: data.taxType,
        period: data.period,
        legalDeadline: new Date(data.legalDeadline),
        internalDeadline: new Date(data.internalDeadline),
        assigneeId: data.assigneeId,
        amount: data.amount ?? null,
        memo: data.memo ?? '',
      },
      include: { assignee: true },
    })

    return NextResponse.json(toFiling(filing), { status: 201 })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: '입력값을 확인하세요.', issues: e.errors }, { status: 400 })
    }
    console.error(e)
    return NextResponse.json({ error: '신고건 생성에 실패했습니다.' }, { status: 500 })
  }
}
