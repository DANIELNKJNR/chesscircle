import { Chess } from 'chess.js'
import { formatScore, winPercent } from '../../chess/evaluation'
import Skeleton from '../ui/Skeleton'

// Turns the engine's moves (e2e4 style) into readable notation: "12. Nf3 Nc6 13. Bb5".
function pvToSan(fen, pv, max = 6) {
  let chess
  try {
    chess = new Chess(fen)
  } catch {
    return ''
  }
  const parts = fen.split(' ')
  let turn = parts[1]
  let number = Number(parts[5]) || 1
  const out = []

  for (const uci of pv.slice(0, max)) {
    let move
    try {
      move = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
    } catch {
      break
    }
    if (turn === 'w') out.push(`${number}.`)
    else if (out.length === 0) out.push(`${number}…`)
    out.push(move.san)
    if (turn === 'b') number += 1
    turn = turn === 'w' ? 'b' : 'w'
  }
  return out.join(' ')
}

const chip = (line) =>
  winPercent(line) >= 50 ? 'bg-board-light text-bg' : 'bg-[#2A2F3B] text-ink'

export default function EngineLines({ fen, analysis, terminal }) {
  const { status, lines, depth, done } = analysis

  if (status === 'error') {
    return (
      <p role="alert" className="text-sm text-highlight">
        The engine couldn’t start. Check that the engine files are installed, then turn analysis off and on again.
      </p>
    )
  }

  if (status === 'loading') {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted">Loading the engine… (the first time takes a few seconds)</p>
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (terminal) {
    return (
      <p className="text-sm text-muted">
        {terminal === 'draw' ? 'The game ends in a draw here.' : 'The game ends in checkmate here.'}
      </p>
    )
  }

  if (lines.length === 0) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted">Thinking…</p>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">
        Stockfish · depth {depth}
        {done ? '' : '…'}
      </p>
      <ol className="space-y-1.5">
        {lines.map((line) => (
          <li key={line.multipv} className="flex items-start gap-2.5 rounded-lg bg-surface px-2.5 py-2">
            <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-xs font-bold tabular-nums ${chip(line)}`}>
              {formatScore(line)}
            </span>
            <span className="min-w-0 text-sm leading-snug text-muted">{pvToSan(fen, line.pv)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
