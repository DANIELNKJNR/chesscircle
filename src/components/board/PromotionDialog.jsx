import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const PIECES = [
  { type: 'q', label: 'Queen', glyph: '♛' },
  { type: 'r', label: 'Rook', glyph: '♜' },
  { type: 'b', label: 'Bishop', glyph: '♝' },
  { type: 'n', label: 'Knight', glyph: '♞' },
]

export default function PromotionDialog({ open, onSelect, onCancel }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-30 grid place-items-center bg-black/60 p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Choose promotion piece"
            className="w-full max-w-xs rounded-xl border border-white/10 bg-surface p-5 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-lg font-semibold">Promote pawn</h2>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {PIECES.map((p, i) => (
                <button
                  key={p.type}
                  autoFocus={i === 0}
                  onClick={() => onSelect(p.type)}
                  aria-label={p.label}
                  className="flex min-h-16 flex-col items-center justify-center rounded-lg bg-elevated transition hover:bg-accent/20 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="text-4xl leading-none">{p.glyph}</span>
                  <span className="mt-1 text-xs text-muted">{p.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}