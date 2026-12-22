import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import { formatTimeControl } from '../../chess/timeControls'

function formatElapsed(seconds) {
  const m = Math.floor(seconds / 60)
  return `${m}:${String(seconds % 60).padStart(2, '0')}`
}

export default function SearchingPanel({ timeControl, rated, elapsed, onCancel }) {
  return (
    <div className="rounded-xl border border-white/10 bg-surface p-5 text-center">
      <div className="flex justify-center"><Spinner /></div>
      <p role="status" className="mt-3 font-display text-lg font-semibold">Looking for an opponent…</p>
      <p className="text-sm text-muted">
        {formatTimeControl(timeControl)} · {rated ? 'Rated' : 'Casual'} · {formatElapsed(elapsed)}
      </p>
      <p className="mx-auto mt-2 max-w-xs text-xs text-muted">
        The longer you wait, the wider the rating range we search.
      </p>
      <Button variant="ghost" className="mt-4 w-full" onClick={onCancel}>Cancel</Button>
    </div>
  )
}