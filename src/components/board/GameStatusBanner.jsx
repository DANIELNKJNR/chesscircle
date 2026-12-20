import { terminationLabel } from '../../utils/formatGame'

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

export default function GameStatusBanner({ status, turn, compact = false }) {
  let headline
  let detail = null

  if (status.over) {
    headline = status.result === 'draw' ? 'Draw' : `${cap(status.result)} wins`
    detail = terminationLabel(status.termination)
  } else {
    headline = `${turn === 'w' ? 'White' : 'Black'} to move`
    if (status.check) detail = 'Check'
  }

  if (compact) {
    return (
      <p role="status" aria-live="polite" className="min-w-0 truncate text-sm">
        <span className="font-semibold">{headline}</span>
        {detail && <span className={status.over ? 'text-muted' : 'text-highlight'}> · {detail}</span>}
      </p>
    )
  }

  return (
    <div role="status" aria-live="polite" className="rounded-xl border border-white/10 bg-surface p-4">
      <p className="font-display text-xl font-bold">{headline}</p>
      {detail && (
        <p className={`mt-0.5 text-sm ${status.over ? 'text-muted' : 'font-semibold text-highlight'}`}>{detail}</p>
      )}
    </div>
  )
}