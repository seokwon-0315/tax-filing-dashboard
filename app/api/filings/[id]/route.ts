import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

function toFiling(f: any) {
  return {
    id: f.id,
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

const updateSchema = z.object({
  clientName: z.string().min(1).optional(),
  taxType: z.enum(['vat', 'withholding', 'income', 'corporate']).optional(),
  period: z.string().optional(),
  legalDeadline: z.string().optional(),
  internalDeadline: z.string().optional(),
  assigneeId: z.string().optional(),
  amount: z.number().nullable().optional(),
  memo: z.string().optional(),
  isDelayed: z.boolean().optional(),
})

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const filing = await prisma.filing.findUnique({
      where: { id: params.id },
      include: { assignee: true },
    })
    if (!filing) return NextResponse.json({ error: '신고건을 찾을 수 없습니다.' }, { status: 404 })
    return NextResponse.json(toFiling(filing))
  } catch {
    return NextResponse.json({ error: '조회 실패' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const data = updateSchema.parse(body)

    const updateData: any = { ...data }
    if (data.legalDeadline) updateData.legalDeadline = new Date(data.legalDeadline)
    if (data.internalDeadline) updateData.internalDeadline = new Date(data.internalDeadline)

    const filing = await prisma.filing.update({
      where: { id: params.id },
      data: updateData,
      include: { assignee: true },
    })
    return NextResponse.json(toFiling(filing))
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: '입력값을 확인하세요.' }, { status: 400 })
    }
    return NextResponse.json({ error: '수정 실패' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.filing.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: '삭제 실패' }, { status: 500 })
  }
}
