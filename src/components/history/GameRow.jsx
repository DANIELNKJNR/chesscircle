import { Link } from 'react-router-dom'
import { resultLabel, terminationLabel, formatGameDate, countMoves } from '../../utils/formatGame'
import { formatTimeControl } from '../../chess/timeControls'
import Avatar from '../ui/Avatar'

const LOCAL_CHIP = {
  white: 'bg-board-light',
  black: 'bg-bg border border-white/30',
  draw: 'bg-muted',
}

const OUTCOME = {
  win: { label: 'Won', tone: 'text-success' },
  loss: { label: 'Lost', tone: 'text-highlight' },
  draw: { label: 'Draw', tone: 'text-ink' },
}

export default function GameRow({ game, myId, opponent }) {
  const online = game.mode === 'online'
  const myColor = game.white_id === myId ? 'white' : 'black'
  const outcome = online
    ? game.result === 'draw'
      ? 'draw'
      : game.result === myColor
        ? 'win'
        : 'loss'
    : null

  const change = online && game.rated ? game[`${myColor}_rating_change`] : null

  const details = [terminationLabel(game.termination), `${countMoves(game.pgn)} moves`]
  details.push(
    online ? `${formatTimeControl(game.time_control)} · ${game.rated ? 'Rated' : 'Casual'}` : 'Pass-and-play',
  )

  return (
    <Link
      to={`/history/${game.id}`}
      className="flex min-h-16 items-center gap-4 px-4 py-3 transition-colors hover:bg-surface"
    >
      {online ? (
        <Avatar profile={opponent} size="sm" />
      ) : (
        <span aria-hidden="true" className={`h-5 w-5 shrink-0 rounded-sm ${LOCAL_CHIP[game.result] ?? 'bg-elevated'}`} />
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">
          {online ? (
            <>
              <span className={OUTCOME[outcome].tone}>{OUTCOME[outcome].label}</span>
              <span className="text-muted"> vs {opponent?.display_name ?? 'opponent'}</span>
            </>
          ) : (
            resultLabel(game.result)
          )}
        </p>
        <p className="truncate text-sm text-muted">{details.join(' · ')}</p>
      </div>

      <div className="shrink-0 text-right">
        {change != null && (
          <p className={`text-sm font-semibold ${change >= 0 ? 'text-success' : 'text-highlight'}`}>
            {change > 0 ? '+' : change < 0 ? '−' : ''}
            {Math.abs(change)}
          </p>
        )}
        <time dateTime={game.finished_at} className="text-sm text-muted">
          {formatGameDate(game.finished_at)}
        </time>
      </div>
    </Link>
  )
}
