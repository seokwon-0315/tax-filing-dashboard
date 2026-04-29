'use client'

import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { AlertTriangle } from 'lucide-react'

interface ConfirmOptions {
  title?: string
  message: string
  confirmLabel?: string
  danger?: boolean
}

interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>
}

const ConfirmContext = createContext<ConfirmContextValue>({
  confirm: async () => false,
})

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<ConfirmOptions>({ message: '' })
  const resolveRef = useRef<(v: boolean) => void>(() => {})

  const confirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    setOptions(opts)
    setOpen(true)
    return new Promise((resolve) => {
      resolveRef.current = resolve
    })
  }, [])

  const handleResult = (result: boolean) => {
    setOpen(false)
    resolveRef.current(result)
  }

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}

      {open && (
        <div
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
          style={{ background: 'rgba(16,24,40,0.4)' }}
          onClick={() => handleResult(false)}
        >
          <div
            className="bg-panel rounded-xl shadow-xl w-full max-w-[400px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${options.danger ? 'bg-[#fee4e2]' : 'bg-[#fef0c7]'}`}>
                <AlertTriangle size={18} className={options.danger ? 'text-[#d92d20]' : 'text-[#f79009]'} />
              </div>
              <div>
                <h3 className="font-semibold text-ink mb-1">{options.title ?? '확인'}</h3>
                <p className="text-sm text-ink-3 leading-relaxed">{options.message}</p>
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => handleResult(false)}
                className="px-4 py-2 text-sm font-medium text-ink-2 border border-line rounded-lg hover:bg-panel-2 transition-colors"
              >
                취소
              </button>
              <button
                onClick={() => handleResult(true)}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                  options.danger
                    ? 'bg-[#d92d20] hover:bg-[#b91c1c]'
                    : 'bg-brand hover:bg-[#2451c7]'
                }`}
              >
                {options.confirmLabel ?? '확인'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}

export const useConfirm = () => useContext(ConfirmContext)
