import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        _count: { select: { clients: true } },
        filings: { select: { status: true, isDelayed: true } },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(users.map(u => {
      const working = u.filings.filter(f => f.status !== 'submitted').length
      const submitted = u.filings.filter(f => f.status === 'submitted').length
      const delayed = u.filings.filter(f => f.isDelayed).length
      const total = u.filings.length
      const delayRate = total > 0 ? parseFloat(((delayed / total) * 100).toFixed(0)) : 0
      const workloadPct = Math.min(100, Math.round((working / 35) * 100))

      return {
        id: u.id,
        name: u.name,
        role: u.role,
        email: u.email,
        avatarColor: u.avatarColor,
        avgProcessingDays: u.avgProcessingDays,
        rating: u.rating,
        clientCount: u._count.clients,
        workingCount: working,
        submittedCount: submitted,
        delayRate,
        workloadPct,
      }
    }))
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: '담당자 목록을 불러오지 못했습니다.' }, { status: 500 })
  }
}
