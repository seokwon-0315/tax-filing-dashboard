'use client'

import Sidebar from '@/components/sidebar'
import Topbar from '@/components/topbar'
import { useState } from 'react'

interface PageShellProps {
  children: React.ReactNode
  onSearch?: (v: string) => void
}

export default function PageShell({ children, onSearch }: PageShellProps) {
  const [search, setSearch] = useState('')

  const handleSearch = (v: string) => {
    setSearch(v)
    onSearch?.(v)
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar search={search} onSearchChange={handleSearch} />
        <main className="flex-1 px-7 pt-6 pb-12">{children}</main>
      </div>
    </div>
  )
}
