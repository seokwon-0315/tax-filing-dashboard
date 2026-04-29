import type { Metadata } from 'next'
import './globals.css'
import { ToastProvider } from '@/components/toast'
import { ConfirmProvider } from '@/components/confirm-dialog'

export const metadata: Metadata = {
  title: '세무지원 — 세금 신고현황',
  description: '세무사무실 세금 신고현황 관리 대시보드',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <ToastProvider>
          <ConfirmProvider>
            {children}
          </ConfirmProvider>
        </ToastProvider>
      </body>
    </html>
  )
}
