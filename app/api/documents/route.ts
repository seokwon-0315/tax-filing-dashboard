import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  fileName: z.string().min(1),
  fileType: z.enum(['pdf', 'xls', 'img', 'hwp']),
  fileSize: z.number().optional(),
  clientId: z.string().min(1),
  folder: z.string().min(1),
  category: z.string().min(1),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
})

function toDoc(d: any) {
  return {
    id: d.id,
    fileName: d.fileName,
    fileType: d.fileType,
    fileSize: d.fileSize,
    clientId: d.clientId,
    clientName: d.client.name,
    folder: d.folder,
    category: d.category,
    status: d.status,
    uploadedAt: d.uploadedAt.toISOString().split('T')[0],
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const category = searchParams.get('category')
    const folder = searchParams.get('folder')
    const status = searchParams.get('status')
    const search = searchParams.get('q')

    const where: any = {}
    if (category && category !== 'all') where.category = category
    if (folder && folder !== 'all') where.folder = folder
    if (status) where.status = status
    if (search) where.fileName = { contains: search }

    const docs = await prisma.document.findMany({
      where,
      include: { client: true },
      orderBy: { uploadedAt: 'desc' },
    })
    return NextResponse.json(docs.map(toDoc))
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: '서류 목록을 불러오지 못했습니다.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)

    const doc = await prisma.document.create({
      data: {
        fileName: data.fileName,
        fileType: data.fileType,
        fileSize: data.fileSize ?? Math.floor(Math.random() * 500000 + 50000),
        clientId: data.clientId,
        folder: data.folder,
        category: data.category,
        status: data.status ?? 'pending',
      },
      include: { client: true },
    })
    return NextResponse.json(toDoc(doc), { status: 201 })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: '입력값을 확인하세요.' }, { status: 400 })
    }
    console.error(e)
    return NextResponse.json({ error: '서류 생성 실패' }, { status: 500 })
  }
}
