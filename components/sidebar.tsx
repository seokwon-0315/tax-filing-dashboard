'use client'

import { Suspense } from 'react'
import { cn } from '@/lib/utils'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  LayoutDashboard, FileText, Receipt, Building2, Users,
  Settings, ChevronRight, BookOpen, BarChart3, FolderOpen
} from 'lucide-react'

interface NavItem {
  icon: React.ReactNode
  label: string
  href: string
  badge?: number
  urgent?: boolean
}

interface NavSection {
  title: string
  items: NavItem[]
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: '워크스페이스',
    items: [
      { icon: <LayoutDashboard size={16} />, label: '신고현황',  href: '/filings',    badge: 7, urgent: true },
      { icon: <FileText size={16} />,        label: '거래처 관리', href: '/clients' },
      { icon: <FolderOpen size={16} />,      label: '문서 관리',  href: '/documents' },
      { icon: <BarChart3 size={16} />,       label: '리포트',     href: '/reports' },
    ],
  },
  {
    title: '세목 바로가기',
    items: [
      { icon: <Receipt size={16} />,   label: '부가세',     href: '/filings?taxType=vat',        badge: 3 },
      { icon: <BookOpen size={16} />,  label: '원천세',     href: '/filings?taxType=withholding', badge: 2, urgent: true },
      { icon: <FileText size={16} />,  label: '종합소득세', href: '/filings?taxType=income' },
      { icon: <Building2 size={16} />, label: '법인세',     href: '/filings?taxType=corporate',  badge: 1 },
    ],
  },
  {
    title: '설정',
    items: [
      { icon: <Users size={16} />,    label: '담당자 관리', href: '/team' },
      { icon: <Settings size={16} />, label: '환경설정',   href: '/settings' },
    ],
  },
]

function SidebarInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const isActive = (href: string) => {
    const [path, query] = href.split('?')
    if (pathname !== path) return false

    if (query) {
      // 쿼리가 있는 링크: 현재 URL의 파라미터와 일치해야 활성
      const linkParams = new URLSearchParams(query)
      for (const [k, v] of linkParams.entries()) {
        if (searchParams.get(k) !== v) return false
      }
      return true
    }

    // 쿼리 없는 링크: /filings의 경우 taxType 파라미터가 없을 때만 활성
    if (path === '/filings') return !searchParams.get('taxType')
    return true
  }

  return (
    <aside className="w-[220px] bg-panel border-r border-line sticky top-0 h-screen overflow-y-auto flex-shrink-0">
      <div className="p-5 pb-3">
        {/* Logo */}
        <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-line">
          <div className="w-8 h-8 bg-ink text-white rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0">
            세
          </div>
          <div>
            <div className="font-bold text-[15px] text-ink leading-tight">세무지원</div>
            <div className="text-[11px] text-ink-3">Tax Filing System</div>
          </div>
        </div>

        {/* Navigation */}
        {NAV_SECTIONS.map((section) => (
          <nav key={section.title} className="mb-4">
            <div className="text-[11px] text-ink-4 uppercase tracking-wide font-semibold px-2.5 py-1 mb-1">
              {section.title}
            </div>
            {section.items.map((item) => {
              const active = isActive(item.href)
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors',
                    active
                      ? 'bg-brand-soft text-brand font-semibold'
                      : 'text-ink-2 hover:bg-panel-2'
                  )}
                >
                  <span className={cn(active ? 'text-brand' : 'text-ink-3')}>{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={cn(
                        'text-[11px] font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-none',
                        item.urgent
                          ? 'bg-[#fee4e2] text-[#d92d20]'
                          : 'bg-[#eaecf0] text-[#667085]'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </a>
              )
            })}
          </nav>
        ))}
      </div>

      {/* Bottom user area */}
      <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-line bg-panel">
        <div className="flex items-center gap-2 p-2 rounded-md hover:bg-panel-2 cursor-pointer transition-colors">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0" style={{ background: '#ec4a99' }}>
            정
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-ink truncate">정하은</div>
            <div className="text-[11px] text-ink-4 truncate">관리자</div>
          </div>
          <ChevronRight size={14} className="text-ink-4 flex-shrink-0" />
        </div>
      </div>
    </aside>
  )
}

export default function Sidebar() {
  return (
    <Suspense fallback={<div className="w-[220px] bg-panel border-r border-line flex-shrink-0" />}>
      <SidebarInner />
    </Suspense>
  )
}
