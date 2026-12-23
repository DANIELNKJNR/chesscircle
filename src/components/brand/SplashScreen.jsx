import { motion } from 'motion/react'

const SQUARES = [
  { x: 9, y: 9, fill: '#E8E0D2' },
  { x: 16, y: 9, fill: '#68796D' },
  { x: 9, y: 16, fill: '#68796D' },
  { x: 16, y: 16, fill: '#E8E0D2' },
]
const LETTERS = 'ChessCircle'.split('')

export default function SplashScreen() {
  return (
    <motion.div
      role="status"
      aria-label="Loading ChessCircle"
      className="fixed inset-0 z-50 grid place-items-center bg-bg"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex flex-col items-center">
        <svg width="104" height="104" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <g transform="rotate(-90 16 16)">
            <motion.circle
              cx="16"
              cy="16"
              r="14"
              stroke="#8973FF"
              strokeWidth="1.6"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
            />
          </g>
          {SQUARES.map((s, i) => (
            <motion.rect
              key={i}
              x={s.x}
              y={s.y}
              width="7"
              height="7"
              fill={s.fill}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.35 + i * 0.1, type: 'spring', stiffness: 420, damping: 18 }}
            />
          ))}
        </svg>

        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight" aria-hidden="true">
          {LETTERS.map((ch, i) => (
            <motion.span
              key={i}
              className={i >= 5 ? 'text-accent' : ''}
              style={{ display: 'inline-block' }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.04, duration: 0.35, ease: 'easeOut' }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        <motion.p
          className="mt-2 text-sm text-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.4 }}
        >
          Chess is better together.
        </motion.p>

        <div className="mt-8 h-0.5 w-40 overflow-hidden rounded-full bg-elevated">
          <motion.div
            className="h-full w-1/3 rounded-full bg-accent"
            animate={{ x: ['-100%', '300%'] }}
            transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </motion.div>
  )
}