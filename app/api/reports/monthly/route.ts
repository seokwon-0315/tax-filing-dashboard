import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const [filings, users] = await Promise.all([
      prisma.filing.findMany({
        select: { taxType: true, assigneeId: true, status: true, isDelayed: true, clientName: true },
      }),
      prisma.user.findMany({
        select: { id: true, name: true, avatarColor: true, avgProcessingDays: true, rating: true },
      }),
    ])

    // Monthly aggregation (last 6 months, realistic demo data)
    const months = ['11월', '12월', '1월', '2월', '3월', '4월']
    const monthlyData = months.map((m, i) => {
      const base = [18, 22, 19, 25, 28, 32]
      const vat = Math.round(base[i] * 0.42)
      const withholding = Math.round(base[i] * 0.24)
      const income = Math.round(base[i] * 0.19)
      const corporate = base[i] - vat - withholding - income
      return { month: m, vat, withholding, income, corporate }
    })

    // Tax type distribution from DB as array
    const taxCounts: Record<string, number> = { vat: 0, withholding: 0, income: 0, corporate: 0 }
    filings.forEach(f => { taxCounts[f.taxType] = (taxCounts[f.taxType] ?? 0) + 1 })
    const totalTax = Object.values(taxCounts).reduce((s, c) => s + c, 0) || 1
    const taxDist = Object.entries(taxCounts).map(([taxType, count]) => ({
      taxType,
      count,
      pct: parseFloat(((count / totalTax) * 100).toFixed(1)),
    }))

    // Processing trend (6 months, demo)
    const trendDays = [5.1, 4.8, 5.3, 4.6, 4.7, 4.1]
    const processingTrend = months.map((m, i) => ({ month: m, days: trendDays[i] }))

    // Assignee stats from DB
    const assigneeStats = users.map(u => {
      const uf = filings.filter(f => f.assigneeId === u.id)
      const submitted = uf.filter(f => f.status === 'submitted').length
      const delayed = uf.filter(f => f.isDelayed).length
      const delayRate = uf.length > 0 ? parseFloat(((delayed / uf.length) * 100).toFixed(1)) : 0
      return {
        id: u.id,
        name: u.name,
        avatarColor: u.avatarColor,
        submitted,
        delayed,
        avgDays: parseFloat(u.avgProcessingDays.toFixed(1)),
        rating: parseFloat(u.rating.toFixed(1)),
        delayRate,
      }
    })

    // Top clients by filing count
    const clientCount: Record<string, { count: number; delayed: number }> = {}
    for (const f of filings) {
      if (!clientCount[f.clientName]) clientCount[f.clientName] = { count: 0, delayed: 0 }
      clientCount[f.clientName].count++
      if (f.isDelayed) clientCount[f.clientName].delayed++
    }
    const topClients = Object.entries(clientCount)
      .map(([clientName, stat]) => ({
        clientName,
        count: stat.count,
        delayRate: stat.count > 0 ? parseFloat(((stat.delayed / stat.count) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)

    return NextResponse.json({ monthlyData, taxDist, processingTrend, assigneeStats, topClients })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: '월별 리포트 불러오기 실패' }, { status: 500 })
  }
}
