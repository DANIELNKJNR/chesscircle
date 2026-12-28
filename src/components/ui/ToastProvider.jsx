import { useCallback, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ToastContext } from './toastContext'

const KINDS = {
  info: 'border-white/10',
  success: 'border-success/50',
  warn: 'border-highlight/50',
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const show = useCallback(
    (message, { kind = 'info', duration = 3500 } = {}) => {
      const id = nextId.current++
      setToasts((list) => [...list.slice(-2), { id, message, kind }])
      setTimeout(() => dismiss(id), duration)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-3 z-40 flex flex-col items-center gap-2 px-4 md:top-4"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto max-w-sm rounded-lg border bg-elevated px-4 py-2.5 text-sm font-medium shadow-lg ${KINDS[t.kind] ?? KINDS.info}`}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
