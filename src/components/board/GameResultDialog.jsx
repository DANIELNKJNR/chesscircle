import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Button from '../ui/Button'
import SaveStatus from './SaveStatus'
import { terminationLabel } from '../../utils/formatGame'

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

const SHOW_DELAY_MS = 700 // lets the final move land before the popup appears

// Burst particles: fixed, deterministic positions (computed once, no randomness during render).
const COLORS = ['bg-board-light', 'bg-board-dark', 'bg-accent', 'bg-highlight']
const BURST = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2
  const distance = 90 + (i % 3) * 32
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    rotate: (i % 2 ? 1 : -1) * (90 + i * 20),
    color: COLORS[i % COLORS.length],
  }
})

const iconProps = {
  width: 36,
  height: 36,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const CrownIcon = () => (
  <svg {...iconProps}>
    <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" />
    <path d="M5 21h14" />
  </svg>
)
const FlagIcon = () => (
  <svg {...iconProps}>
    <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
  </svg>
)
const HalfIcon = () => <span className="font-display text-4xl font-bold leading-none">½</span>

const KINDS = {
  win: { icon: CrownIcon, style: 'bg-accent/15 text-accent' },
  draw: { icon: HalfIcon, style: 'bg-elevated text-highlight' },
  loss: { icon: FlagIcon, style: 'bg-elevated text-muted' },
}

// viewerColor is optional: with it the popup says "You won!" / "You lost", without it the winning side is named.
// extra: optional content shown under the result (rating change). actions: optional custom buttons
// [{ label, onClick, variant, disabled }]. Without actions the original New game / Review buttons show.
export default function GameResultDialog({
  open,
  result,
  termination,
  viewerColor = null,
  saveState,
  onRetry,
  canReview,
  onReview,
  onNewGame,
  onClose,
  extra = null,
  actions = null,
}) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => setReady(true), SHOW_DELAY_MS)
    return () => {
      clearTimeout(t)
      setReady(false)
    }
  }, [open])

  const show = open && ready

  useEffect(() => {
    if (!show) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show, onClose])

  let kind = 'win'
  let title
  if (result === 'draw') {
    kind = 'draw'
    title = 'Draw'
  } else if (viewerColor) {
    kind = result === viewerColor ? 'win' : 'loss'
    title = kind === 'win' ? 'You won!' : 'You lost'
  } else {
    title = `${cap(result ?? '')} wins`
  }

  const { icon: Icon, style } = KINDS[kind]

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-30 grid place-items-center bg-black/65 p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="result-title"
            className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-surface p-6 text-center shadow-2xl"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative mx-auto h-20 w-20">
              {kind === 'win' &&
                BURST.map((p) => (
                  <motion.span
                    key={p.id}
                    aria-hidden="true"
                    className={`absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-[2px] ${p.color}`}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                    animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.6, rotate: p.rotate }}
                    transition={{ duration: 1, delay: 0.25, ease: 'easeOut' }}
                  />
                ))}
              {kind === 'win' && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border-2 border-accent"
                  initial={{ scale: 1, opacity: 0 }}
                  animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                  transition={{ duration: 1.4, repeat: 2, delay: 0.3, ease: 'easeOut' }}
                />
              )}
              <motion.div
                className={`relative grid h-20 w-20 place-items-center rounded-full ${style}`}
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.1 }}
              >
                <Icon />
              </motion.div>
            </div>

            <motion.h2
              id="result-title"
              className="mt-5 font-display text-3xl font-bold"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              {title}
            </motion.h2>
            <motion.p
              className="mt-1 text-muted"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32 }}
            >
              {terminationLabel(termination)}
            </motion.p>

            {extra && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.38 }}
              >
                {extra}
              </motion.div>
            )}

            <motion.div
              className="mt-6 space-y-2.5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
            >
              {actions ? (
                actions.map((a, i) => (
                  <Button
                    key={a.label}
                    autoFocus={i === 0}
                    variant={a.variant ?? 'ghost'}
                    className="w-full"
                    disabled={a.disabled}
                    onClick={a.onClick}
                  >
                    {a.label}
                  </Button>
                ))
              ) : (
                <>
                  <Button autoFocus className="w-full" onClick={onNewGame}>New game</Button>
                  <Button variant="ghost" className="w-full" disabled={!canReview} onClick={onReview}>
                    Review game
                  </Button>
                </>
              )}
              <button
                onClick={onClose}
                className="min-h-11 w-full rounded-lg text-sm text-muted transition-colors hover:text-ink"
              >
                Close
              </button>
              {!actions && (
                <div className="min-h-5">
                  <SaveStatus saveState={saveState} onRetry={onRetry} />
                </div>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}