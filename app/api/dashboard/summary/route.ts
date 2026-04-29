import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const threeDaysLater = new Date(today)
    threeDaysLater.setDate(today.getDate() + 3)
    threeDaysLater.setHours(23, 59, 59, 999)

    const [urgent, noReceipt, working, done, submittedFilings] = await Promise.all([
      prisma.filing.count({
        where: {
          status: { not: 'submitted' },
          legalDeadline: { gte: today, lte: threeDaysLater },
        },
      }),
      prisma.filing.count({ where: { status: 'requested' } }),
      prisma.filing.count({ where: { status: { in: ['drafting', 'reviewing'] } } }),
      prisma.filing.count({ where: { status: 'submitted' } }),
      prisma.filing.findMany({
        where: { status: 'submitted', amount: { not: null } },
        select: { amount: true },
      }),
    ])

    const totalAmount = submittedFilings.reduce((sum, f) => sum + (f.amount ?? 0), 0)

    return NextResponse.json({ urgent, noReceipt, working, done, totalAmount })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: '요약 데이터를 불러오지 못했습니다.' }, { status: 500 })
  }
}
