import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

const VALID_STATUSES = ['requested', 'received', 'drafting', 'reviewing', 'submitted']

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status } = await req.json()
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: '유효하지 않은 상태값입니다.' }, { status: 400 })
    }

    const filing = await prisma.filing.update({
      where: { id: params.id },
      data: { status },
      include: { assignee: true },
    })

    return NextResponse.json({
      id: filing.id,
      status: filing.status,
      assigneeName: filing.assignee.name,
      assigneeColor: filing.assignee.avatarColor,
    })
  } catch {
    return NextResponse.json({ error: '상태 변경 실패' }, { status: 500 })
  }
}
