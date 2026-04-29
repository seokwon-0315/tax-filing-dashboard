import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1),
  bizNo: z.string().min(1),
  representative: z.string().min(1),
  industry: z.string().min(1),
  type: z.enum(['corporate', 'individual']),
  assigneeId: z.string().min(1),
  contractDate: z.string(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  region: z.string().optional(),
})

function toClient(c: any) {
  return {
    id: c.id,
    name: c.name,
    bizNo: c.bizNo,
    representative: c.representative,
    industry: c.industry,
    type: c.type,
    assigneeId: c.assigneeId,
    assigneeName: c.assignee.name,
    assigneeColor: c.assignee.avatarColor,
    contractDate: c.contractDate.toISOString().split('T')[0],
    status: c.status,
    region: c.region,
    activeFilingsCount: c._count?.filings ?? 0,
    createdAt: c.createdAt,
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const type = searchParams.get('type')
    const assigneeId = searchParams.get('assigneeId')
    const status = searchParams.get('status')
    const industry = searchParams.get('industry')
    const search = searchParams.get('q')

    const where: any = {}
    if (type && type !== 'all') where.type = type
    if (assigneeId && assigneeId !== 'all') where.assigneeId = assigneeId
    if (status && status !== 'all') where.status = status
    if (industry && industry !== 'all') where.industry = industry
    if (search) where.name = { contains: search }

    const clients = await prisma.client.findMany({
      where,
      include: {
        assignee: true,
        _count: { select: { filings: { where: { status: { not: 'submitted' } } } } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(clients.map(toClient))
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: '거래처 목록을 불러오지 못했습니다.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)

    const client = await prisma.client.create({
      data: {
        name: data.name,
        bizNo: data.bizNo,
        representative: data.representative,
        industry: data.industry,
        type: data.type,
        assigneeId: data.assigneeId,
        contractDate: new Date(data.contractDate),
        status: data.status ?? 'active',
        region: data.region ?? '',
      },
      include: { assignee: true, _count: { select: { filings: true } } },
    })

    return NextResponse.json(toClient(client), { status: 201 })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: '입력값을 확인하세요.', issues: e.errors }, { status: 400 })
    }
    console.error(e)
    return NextResponse.json({ error: '거래처 생성에 실패했습니다.' }, { status: 500 })
  }
}
