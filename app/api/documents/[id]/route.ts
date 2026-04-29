import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const doc = await prisma.document.update({
      where: { id: params.id },
      data: { status: body.status },
      include: { client: true },
    })
    return NextResponse.json({
      id: doc.id, fileName: doc.fileName, status: doc.status,
      clientName: doc.client.name, uploadedAt: doc.uploadedAt.toISOString().split('T')[0],
    })
  } catch {
    return NextResponse.json({ error: '수정 실패' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.document.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: '삭제 실패' }, { status: 500 })
  }
}
