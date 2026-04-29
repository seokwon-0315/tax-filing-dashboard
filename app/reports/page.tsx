'use client'

import { useState, useEffect } from 'react'
import PageShell from '@/components/page-shell'
import { useToast } from '@/components/toast'
import { TrendingUp, TrendingDown, Minus, Star, AlertTriangle, CheckCircle2, Clock, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SummaryData {
  submitted: number; submittedPrev: number
  delayed: number; delayedPrev: number
  avgProcessingDays: number; avgProcessingDaysPrev: number
  avgRating: number; avgRatingPrev: number
  delayRate: number; delayRatePrev: number
}

interface MonthlyPoint { month: string; vat: number; withholding: number; income: number; corporate: number }
interface TaxDist { taxType: string; count: number; pct: number }
interface ProcessingTrend { month: string; days: number }
interface AssigneeStat {
  id: string; name: string; avatarColor: string
  submitted: number; delayed: number; avgDays: number; rating: number; delayRate: number
}
interface TopClient { clientName: string; count: number; delayRate: number }

interface ReportData {
  monthlyData: MonthlyPoint[]
  taxDist: TaxDist[]
  processingTrend: ProcessingTrend[]
  assigneeStats: AssigneeStat[]
  topClients: TopClient[]
}

const TAX_COLOR: Record<string, string> = {
  vat: '#2d5fd9',
  withholding: '#7c3aed',
  income: '#059669',
  corporate: '#d97706',
}
const TAX_LABEL: Record<string, string> = {
  vat: '부가세', withholding: '원천세', income: '종소세', corporate: '법인세',
}

function Trend({ curr, prev, unit = '', lowerBetter = false }: { curr: number; prev: number; unit?: string; lowerBetter?: boolean }) {
  const diff = curr - prev
  const pct = prev !== 0 ? Math.abs(diff / prev * 100).toFixed(1) : '0'
  const isUp = diff > 0
  const isGood = lowerBetter ? !isUp : isUp
  if (diff === 0) return <span className="text-[12px] text-ink-3 flex items-center gap-0.5"><Minus size={11} /> 전월 동일</span>
  return (
    <span className={cn('text-[12px] flex items-center gap-0.5 font-medium', isGood ? 'text-[#067647]' : 'text-[#d92d20]')}>
      {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {pct}% {isUp ? '증가' : '감소'}
    </span>
  )
}

function KpiCard({ icon, label, value, unit, prev, lowerBetter, color }: {
  icon: React.ReactNode; label: string; value: number; unit?: string; prev: number; lowerBetter?: boolean; color: string
}) {
  return (
    <div className="bg-panel rounded-xl border border-line p-5 shadow-card">
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', color)}>{icon}</div>
      </div>
      <div className="text-[28px] font-bold text-ink leading-none mb-1">
        {value.toLocaleString()}{unit && <span className="text-[16px] font-medium text-ink-2 ml-1">{unit}</span>}
      </div>
      <div className="text-sm text-ink-3 mb-2">{label}</div>
      <Trend curr={value} prev={prev} lowerBetter={lowerBetter} />
    </div>
  )
}

/* ── Bar Chart (SVG stacked) ── */
function BarChart({ data }: { data: MonthlyPoint[] }) {
  const keys: (keyof Omit<MonthlyPoint, 'month'>)[] = ['vat', 'withholding', 'income', 'corporate']
  const maxVal = Math.max(...data.map(d => keys.reduce((s, k) => s + (d[k] as number), 0)), 1)
  const W = 560; const H = 180; const BAR_W = 48; const GAP = (W - data.length * BAR_W) / (data.length + 1)

  return (
    <svg viewBox={`0 0 ${W} ${H + 30}`} className="w-full" style={{ maxHeight: 220 }}>
      {[0, 0.25, 0.5, 0.75, 1].map(t => {
        const y = H - t * H
        return <line key={t} x1={0} y1={y} x2={W} y2={y} stroke="#eaecf0" strokeWidth={1} />
      })}
      {data.map((d, i) => {
        const x = GAP + i * (BAR_W + GAP)
        let stackY = H
        return (
          <g key={d.month}>
            {keys.map(k => {
              const h = Math.max((d[k] as number) / maxVal * H, 0)
              stackY -= h
              return <rect key={k} x={x} y={stackY} width={BAR_W} height={h} fill={TAX_COLOR[k]} rx={k === 'vat' ? 0 : 0} />
            })}
            <text x={x + BAR_W / 2} y={H + 18} textAnchor="middle" fontSize={11} fill="#98a2b3">{d.month}</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ── Donut Chart (SVG) ── */
function DonutChart({ data }: { data: TaxDist[] }) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1
  const R = 70; const CX = 90; const CY = 90; const STROKE = 28
  let angle = -90

  const arcs = data.map(d => {
    const sweep = (d.count / total) * 360
    const start = angle
    angle += sweep
    return { ...d, start, sweep }
  })

  const polarToXY = (cx: number, cy: number, r: number, deg: number) => {
    const rad = (deg * Math.PI) / 180
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }

  const describeArc = (cx: number, cy: number, r: number, startDeg: number, endDeg: number) => {
    const s = polarToXY(cx, cy, r, startDeg)
    const e = polarToXY(cx, cy, r, endDeg)
    const large = endDeg - startDeg > 180 ? 1 : 0
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`
  }

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 180 180" style={{ width: 140, height: 140, flexShrink: 0 }}>
        {arcs.map(arc => arc.sweep > 0 && (
          <path
            key={arc.taxType}
            d={describeArc(CX, CY, R, arc.start, arc.start + arc.sweep - 1)}
            fill="none"
            stroke={TAX_COLOR[arc.taxType] ?? '#ccc'}
            strokeWidth={STROKE}
            strokeLinecap="butt"
          />
        ))}
        <text x={CX} y={CY - 6} textAnchor="middle" fontSize={22} fontWeight="bold" fill="#1b1f27">{total}</text>
        <text x={CX} y={CY + 14} textAnchor="middle" fontSize={10} fill="#98a2b3">총 건수</text>
      </svg>
      <div className="space-y-2 flex-1">
        {arcs.map(arc => (
          <div key={arc.taxType} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: TAX_COLOR[arc.taxType] ?? '#ccc' }} />
              <span className="text-sm text-ink-2">{TAX_LABEL[arc.taxType] ?? arc.taxType}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-ink tabular-nums">{arc.count}건</span>
              <span className="text-[12px] text-ink-3 w-10 text-right">{arc.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Line Chart (SVG polyline) ── */
function LineChart({ data }: { data: ProcessingTrend[] }) {
  if (!data.length) return null
  const W = 480; const H = 120; const PAD = 30
  const vals = data.map(d => d.days)
  const min = Math.min(...vals) - 0.5
  const max = Math.max(...vals) + 0.5
  const xStep = (W - PAD * 2) / (data.length - 1 || 1)
  const yScale = (v: number) => H - PAD - ((v - min) / (max - min || 1)) * (H - PAD * 2)

  const points = data.map((d, i) => `${PAD + i * xStep},${yScale(d.days)}`).join(' ')

  return (
    <svg viewBox={`0 0 ${W} ${H + 20}`} className="w-full" style={{ maxHeight: 160 }}>
      <polyline points={points} fill="none" stroke="#2d5fd9" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => (
        <g key={d.month}>
          <circle cx={PAD + i * xStep} cy={yScale(d.days)} r={4} fill="white" stroke="#2d5fd9" strokeWidth={2} />
          <text x={PAD + i * xStep} y={H + 14} textAnchor="middle" fontSize={11} fill="#98a2b3">{d.month}</text>
          <text x={PAD + i * xStep} y={yScale(d.days) - 8} textAnchor="middle" fontSize={11} fill="#1b1f27" fontWeight="600">{d.days}일</text>
        </g>
      ))}
    </svg>
  )
}

export default function ReportsPage() {
  const [summary, setSummary] = useState<SummaryData | null>(null)
  const [report, setReport] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    Promise.all([
      fetch('/api/reports/summary').then(r => r.json()),
      fetch('/api/reports/monthly').then(r => r.json()),
    ]).then(([s, r]) => {
      setSummary(s)
      setReport(r)
    }).catch(() => toast('리포트 데이터 불러오기 실패', 'error'))
      .finally(() => setLoading(false))
  }, [toast])

  if (loading || !summary || !report) {
    return (
      <PageShell>
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-panel-2 rounded" />
          <div className="grid grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-32 bg-panel-2 rounded-xl" />)}
          </div>
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-64 bg-panel-2 rounded-xl" />)}
          </div>
        </div>
      </PageShell>
    )
  }

  const { monthlyData, taxDist, processingTrend, assigneeStats, topClients } = report

  return (
    <PageShell>
      <div className="mb-5">
        <h1 className="text-[24px] font-bold text-ink" style={{ letterSpacing: '-0.5px' }}>리포트 · 성과 분석</h1>
        <p className="text-sm text-ink-3 mt-0.5">이번 달 업무 현황 및 팀 성과를 확인하세요</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <KpiCard
          icon={<CheckCircle2 size={18} className="text-[#067647]" />}
          label="이번달 제출 건수" value={summary.submitted} unit="건" prev={summary.submittedPrev}
          color="bg-[#ecfdf3]"
        />
        <KpiCard
          icon={<AlertTriangle size={18} className="text-[#d92d20]" />}
          label="지연 건수" value={summary.delayed} unit="건" prev={summary.delayedPrev}
          color="bg-[#fee4e2]" lowerBetter
        />
        <KpiCard
          icon={<Clock size={18} className="text-brand" />}
          label="평균 처리 일수" value={parseFloat(summary.avgProcessingDays.toFixed(1))} unit="일"
          prev={summary.avgProcessingDaysPrev} color="bg-brand-soft" lowerBetter
        />
        <KpiCard
          icon={<Star size={18} className="text-[#f79009]" />}
          label="고객 만족도 평균" value={parseFloat(summary.avgRating.toFixed(1))} unit="/ 5"
          prev={summary.avgRatingPrev} color="bg-[#fffaeb]"
        />
        <KpiCard
          icon={<Users size={18} className="text-[#7c3aed]" />}
          label="지연율" value={parseFloat(summary.delayRate.toFixed(1))} unit="%"
          prev={summary.delayRatePrev} color="bg-[#f5f3ff]" lowerBetter
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* Monthly Bar Chart */}
        <div className="col-span-2 bg-panel rounded-xl border border-line p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-ink">월별 신고 제출 현황</h2>
            <div className="flex items-center gap-3">
              {(Object.entries(TAX_COLOR) as [string, string][]).map(([k, c]) => (
                <div key={k} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ background: c }} />
                  <span className="text-[12px] text-ink-3">{TAX_LABEL[k]}</span>
                </div>
              ))}
            </div>
          </div>
          <BarChart data={monthlyData} />
        </div>

        {/* Donut Chart */}
        <div className="bg-panel rounded-xl border border-line p-5 shadow-card">
          <h2 className="text-[15px] font-semibold text-ink mb-4">세목별 비율</h2>
          <DonutChart data={taxDist} />
        </div>
      </div>

      {/* Processing Trend + Assignee Table */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* Line Chart */}
        <div className="bg-panel rounded-xl border border-line p-5 shadow-card">
          <h2 className="text-[15px] font-semibold text-ink mb-4">평균 처리 일수 추이</h2>
          <LineChart data={processingTrend} />
        </div>

        {/* Assignee Performance */}
        <div className="col-span-2 bg-panel rounded-xl border border-line overflow-hidden shadow-card">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-[15px] font-semibold text-ink">담당자별 성과</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="bg-panel-2 border-b border-line">
                {['담당자', '제출', '지연', '평균처리일', '지연율', '만족도'].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-ink-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assigneeStats.map(a => (
                <tr key={a.id} className="border-b border-line last:border-0 hover:bg-[#fafbfc]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold" style={{ background: a.avatarColor }}>
                        {a.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-ink">{a.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-ink tabular-nums font-medium">{a.submitted}</td>
                  <td className="px-4 py-3 text-sm tabular-nums">
                    <span className={cn('font-medium', a.delayed > 0 ? 'text-[#d92d20]' : 'text-[#067647]')}>{a.delayed}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-ink tabular-nums">{a.avgDays}일</td>
                  <td className="px-4 py-3">
                    <span className={cn('text-sm font-medium', a.delayRate <= 3 ? 'text-[#067647]' : a.delayRate <= 7 ? 'text-[#b54708]' : 'text-[#d92d20]')}>
                      {a.delayRate}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-sm">
                      <Star size={12} className="text-[#f79009]" fill="#f79009" />
                      <span className="font-medium text-ink">{a.rating}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Clients */}
      <div className="bg-panel rounded-xl border border-line overflow-hidden shadow-card">
        <div className="px-5 py-4 border-b border-line">
          <h2 className="text-[15px] font-semibold text-ink">거래처별 신고 현황</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-panel-2 border-b border-line">
              {['순위', '거래처명', '신고 건수', '지연율', '상태'].map(h => (
                <th key={h} className="px-5 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-ink-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topClients.map((c, i) => (
              <tr key={c.clientName} className="border-b border-line last:border-0 hover:bg-[#fafbfc]">
                <td className="px-5 py-3">
                  <span className={cn('text-sm font-bold', i === 0 ? 'text-[#d97706]' : i === 1 ? 'text-[#6b7280]' : i === 2 ? 'text-[#b45309]' : 'text-ink-3')}>
                    {i + 1}위
                  </span>
                </td>
                <td className="px-5 py-3 text-sm font-medium text-ink">{c.clientName}</td>
                <td className="px-5 py-3 text-sm text-ink tabular-nums font-medium">{c.count}건</td>
                <td className="px-5 py-3">
                  <span className={cn('text-sm font-medium', c.delayRate <= 3 ? 'text-[#067647]' : c.delayRate <= 7 ? 'text-[#b54708]' : 'text-[#d92d20]')}>
                    {c.delayRate}%
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span className={cn(
                    'px-2 py-0.5 rounded text-[11px] font-semibold',
                    c.delayRate <= 3 ? 'bg-[#ecfdf3] text-[#067647]' : c.delayRate <= 7 ? 'bg-[#fffaeb] text-[#b54708]' : 'bg-[#fee4e2] text-[#d92d20]'
                  )}>
                    {c.delayRate <= 3 ? '양호' : c.delayRate <= 7 ? '주의' : '위험'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  )
}
