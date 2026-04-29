'use client'

import { Bell, Search, ChevronRight } from 'lucide-react'

interface TopbarProps {
  search: string
  onSearchChange: (v: string) => void
}

export default function Topbar({ search, onSearchChange }: TopbarProps) {
  return (
    <header className="border-b border-line bg-panel px-7 py-3.5 flex items-center justify-between sticky top-0 z-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-ink-3">
        <span>워크스페이스</span>
        <ChevronRight size={14} className="text-ink-4" />
        <span className="text-ink font-medium">신고현황</span>
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative w-[280px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
          <input
            type="text"
            placeholder="거래처명, 세목 검색..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-panel-2 border border-line rounded-md outline-none focus:border-brand focus:bg-white transition-colors placeholder:text-ink-4"
          />
        </div>

        {/* Notifications */}
        <button className="relative w-8 h-8 flex items-center justify-center rounded-md hover:bg-panel-2 transition-colors">
          <Bell size={16} className="text-ink-3" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red rounded-full" />
        </button>

        {/* User chip */}
        <button className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border border-line hover:bg-panel-2 transition-colors">
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: '#ec4a99' }}>
            정
          </div>
          <span className="text-sm font-medium text-ink">정하은</span>
        </button>
      </div>
    </header>
  )
}
