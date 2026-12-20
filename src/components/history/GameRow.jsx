import { Link } from 'react-router-dom'
import { resultLabel, terminationLabel, modeLabel, formatGameDate, countMoves } from '../../utils/formatGame'

const CHIPS = {
  white: 'bg-board-light',
  black: 'bg-bg border border-white/30',
  draw: 'bg-muted',
}

export default function GameRow({ game }) {
  return (
    <Link
      to={`/history/${game.id}`}
      className="flex min-h-16 items-center gap-4 px-4 py-3 transition-colors hover:bg-surface"
    >
      <span aria-hidden="true" className={`h-5 w-5 shrink-0 rounded-sm ${CHIPS[game.result] ?? 'bg-elevated'}`} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">
          {resultLabel(game.result)} <span className="text-muted">· {terminationLabel(game.termination)}</span>
        </p>
        <p className="text-sm text-muted">
          {countMoves(game.pgn)} moves · {modeLabel(game.mode)}
        </p>
      </div>
      <time dateTime={game.finished_at} className="shrink-0 text-sm text-muted">
        {formatGameDate(game.finished_at)}
      </time>
    </Link>
  )
}