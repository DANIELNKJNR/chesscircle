import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'
import { getMyGames, getMyStats, opponentIds } from '../services/gameService'
import { getPlayers } from '../services/onlineGameService'
import GameRow from '../components/history/GameRow'
import StatsStrip from '../components/history/StatsStrip'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

const PAGE_SIZE = 20

async function loadOpponents(games, myId) {
  const ids = opponentIds(games, myId)
  if (ids.length === 0) return {}
  const rows = await getPlayers(ids)
  return Object.fromEntries(rows.map((p) => [p.id, p]))
}

export default function HistoryPage() {
  const myId = useSelector(selectUser)?.id
  const [games, setGames] = useState([])
  const [players, setPlayers] = useState({})
  const [stats, setStats] = useState(null)
  const [hasMore, setHasMore] = useState(false)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    if (!myId) return
    let cancelled = false
    async function load() {
      try {
        const [list, s] = await Promise.all([getMyGames({ limit: PAGE_SIZE }), getMyStats()])
        const opponents = await loadOpponents(list.games, myId)
        if (cancelled) return
        setGames(list.games)
        setPlayers(opponents)
        setHasMore(list.hasMore)
        setStats(s)
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('error')
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [myId])

  async function loadMore() {
    setLoadingMore(true)
    try {
      const list = await getMyGames({ limit: PAGE_SIZE, offset: games.length })
      const opponents = await loadOpponents(list.games, myId)
      setGames((prev) => [...prev, ...list.games])
      setPlayers((prev) => ({ ...prev, ...opponents }))
      setHasMore(list.hasMore)
    } catch {
      setStatus('error')
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-display text-3xl font-bold">History</h1>

      {status === 'loading' && (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      )}

      {status === 'error' && (
        <EmptyState title="Couldn’t load your games" message="Check your connection and refresh the page." />
      )}

      {status === 'ready' && (
        <>
          <StatsStrip stats={stats} />

          {games.length === 0 ? (
            <EmptyState title="No games yet" message="Finish a game and it will be saved here automatically.">
              <Link
                to="/play"
                className="inline-flex min-h-11 items-center rounded-lg bg-flame shadow-[0_10px_28px_-10px_rgba(255,122,47,0.75)] px-5 font-semibold text-bg transition hover:brightness-110"
              >
                Play a game
              </Link>
            </EmptyState>
          ) : (
            <>
              <ul className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
                {games.map((g) => {
                  const oppId = g.white_id === myId ? g.black_id : g.white_id
                  return (
                    <li key={g.id}>
                      <GameRow game={g} myId={myId} opponent={players[oppId]} />
                    </li>
                  )
                })}
              </ul>
              {hasMore && (
                <Button variant="ghost" loading={loadingMore} onClick={loadMore} className="w-full">
                  Load more
                </Button>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
