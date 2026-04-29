import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

function toClient(c: any) {
  return {
    id: c.id, name: c.name, bizNo: c.bizNo, representative: c.representative,
    industry: c.industry, type: c.type, assigneeId: c.assigneeId,
    assigneeName: c.assignee.name, assigneeColor: c.assignee.avatarColor,
    contractDate: c.contractDate.toISOString().split('T')[0],
    status: c.status, region: c.region,
    activeFilingsCount: c._count?.filings ?? 0,
  }
}

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  bizNo: z.string().optional(),
  representative: z.string().optional(),
  industry: z.string().optional(),
  type: z.enum(['corporate', 'individual']).optional(),
  assigneeId: z.string().optional(),
  contractDate: z.string().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  region: z.string().optional(),
})

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const client = await prisma.client.findUniqueOrThrow({
      where: { id: params.id },
      include: { assignee: true, _count: { select: { filings: { where: { status: { not: 'submitted' } } } } } },
    })
    return NextResponse.json(toClient(client))
  } catch {
    return NextResponse.json({ error: '거래처를 찾을 수 없습니다.' }, { status: 404 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const data = updateSchema.parse(body)
    const updateData: any = { ...data }
    if (data.contractDate) updateData.contractDate = new Date(data.contractDate)

    const client = await prisma.client.update({
      where: { id: params.id },
      data: updateData,
      include: { assignee: true, _count: { select: { filings: true } } },
    })
    return NextResponse.json(toClient(client))
  } catch {
    return NextResponse.json({ error: '수정 실패' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.document.deleteMany({ where: { clientId: params.id } })
    await prisma.filing.deleteMany({ where: { clientId: params.id } })
    await prisma.client.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: '삭제 실패' }, { status: 500 })
  }
}
