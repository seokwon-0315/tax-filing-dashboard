'use client'

import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { cn } from '@/lib/utils'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'info'

interface ToastItem {
  id: string
  message: string
  type: ToastType
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} })

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    clearTimeout(timers.current[id])
    delete timers.current[id]
  }, [])

  const toast = useCallback(
    (message: string, type: ToastType = 'success') => {
      const id = Math.random().toString(36).slice(2)
      setToasts((prev) => [...prev, { id, message, type }])
      timers.current[id] = setTimeout(() => remove(id), 3500)
    },
    [remove]
  )

  const icons = {
    success: <CheckCircle size={16} className="text-[#12b76a] flex-shrink-0" />,
    error: <XCircle size={16} className="text-[#d92d20] flex-shrink-0" />,
    info: <Info size={16} className="text-[#2d5fd9] flex-shrink-0" />,
  }

  const borders = {
    success: 'border-l-4 border-[#12b76a]',
    error: 'border-l-4 border-[#d92d20]',
    info: 'border-l-4 border-[#2d5fd9]',
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-center gap-3 bg-panel rounded-lg px-4 py-3 shadow-xl min-w-[280px] max-w-[400px]',
              borders[t.type],
              'animate-in slide-in-from-right-full duration-200'
            )}
          >
            {icons[t.type]}
            <span className="text-sm text-ink flex-1">{t.message}</span>
            <button
              onClick={() => remove(t.id)}
              className="text-ink-4 hover:text-ink transition-colors ml-1"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
