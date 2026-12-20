import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getGameById } from '../services/gameService'
import { resultLabel, terminationLabel, modeLabel, formatGameDate } from '../utils/formatGame'
import GameReplay from '../components/history/GameReplay'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

export default function GameReplayPage() {
  const { gameId } = useParams()
  const [result, setResult] = useState({ gameId: null, game: null, failed: false })

  useEffect(() => {
    let cancelled = false
    getGameById(gameId)
      .then((game) => !cancelled && setResult({ gameId, game, failed: false }))
      .catch(() => !cancelled && setResult({ gameId, game: null, failed: true }))
    return () => {
      cancelled = true
    }
  }, [gameId])

  // Loading is derived: the stored result only counts if it belongs to the current URL.
  const settled = result.gameId === gameId
  const status = !settled ? 'loading' : result.failed ? 'error' : result.game ? 'ready' : 'notfound'
  const game = result.game

  if (status === 'loading') {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="aspect-square w-full max-w-[640px]" />
      </div>
    )
  }
  if (status === 'notfound') {
    return <EmptyState title="Game not found" message="It may not exist, or it isn’t yours to view." />
  }
  if (status === 'error') {
    return <EmptyState title="Couldn’t load this game" message="Check your connection and try again." />
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/history" className="text-sm text-accent hover:underline">← History</Link>
        <h1 className="mt-2 font-display text-2xl font-bold">
          {resultLabel(game.result)} <span className="text-muted">· {terminationLabel(game.termination)}</span>
        </h1>
        <p className="text-sm text-muted">
          {modeLabel(game.mode)} · {formatGameDate(game.finished_at)}
        </p>
      </div>
      <GameReplay pgn={game.pgn} />
    </div>
  )
}