import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'
import { getOnlineGame, getPlayers, resignGame, friendlyError } from '../services/onlineGameService'
import { formatTimeControl } from '../chess/timeControls'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

// Placeholder: the live board arrives in Step 5. For now it proves matchmaking and challenges work.
export default function GamePage() {
  const { gameId } = useParams()
  const navigate = useNavigate()
  const userId = useSelector(selectUser)?.id
  const [result, setResult] = useState({ gameId: null, game: null, players: [], failed: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getOnlineGame(gameId)
      .then(async ({ game }) => {
        const players = game ? await getPlayers([game.white_id, game.black_id]) : []
        if (!cancelled) setResult({ gameId, game, players, failed: false })
      })
      .catch(() => !cancelled && setResult({ gameId, game: null, players: [], failed: true }))
    return () => {
      cancelled = true
    }
  }, [gameId])

  async function handleAbort() {
    setBusy(true)
    setError('')
    try {
      await resignGame(gameId) // before both sides have moved, this aborts the game
      navigate('/play')
    } catch (err) {
      setError(friendlyError(err))
      setBusy(false)
    }
  }

  if (result.gameId !== gameId) {
    return (
      <div className="mx-auto max-w-md space-y-4 pt-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  const { game, players } = result
  if (result.failed || !game || game.mode !== 'online') {
    return <EmptyState title="Game not found" message="It may not exist, or it isn’t yours to view." />
  }

  const myColor = game.white_id === userId ? 'White' : 'Black'
  const opponentId = game.white_id === userId ? game.black_id : game.white_id
  const opponent = players.find((p) => p.id === opponentId)

  return (
    <div className="mx-auto max-w-md space-y-6 pt-4">
      <h1 className="font-display text-3xl font-bold">
        {game.status === 'active' ? 'Your game is ready' : 'This game has ended'}
      </h1>

      <div className="space-y-4 rounded-xl border border-white/10 bg-surface p-5">
        <div className="flex items-center gap-3">
          <Avatar profile={opponent} size="md" />
          <div className="min-w-0">
            <p className="text-sm text-muted">Opponent</p>
            <p className="truncate font-semibold">{opponent ? opponent.display_name : 'Unknown'}</p>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-muted">You play</dt>
            <dd className="font-semibold">{myColor}</dd>
          </div>
          <div>
            <dt className="text-muted">Time</dt>
            <dd className="font-semibold">{formatTimeControl(game.time_control)}</dd>
          </div>
          <div>
            <dt className="text-muted">Type</dt>
            <dd className="font-semibold">{game.rated ? 'Rated' : 'Casual'}</dd>
          </div>
        </dl>
      </div>

      {game.status === 'active' ? (
        <>
          <p className="text-muted">
            The live board arrives in the next step. Until then, abort this game to free up matchmaking.
            If nobody moves it is aborted automatically within a minute or two.
          </p>
          {error && <p role="alert" className="text-sm text-highlight">{error}</p>}
          <Button variant="ghost" className="w-full" loading={busy} onClick={handleAbort}>
            Abort game
          </Button>
        </>
      ) : (
        <>
          {game.status === 'finished' && (
            <Link to={`/history/${game.id}`} className="text-accent hover:underline">View the replay</Link>
          )}
          <Link to="/play" className="block text-accent hover:underline">Back to the lobby</Link>
        </>
      )}
    </div>
  )
}