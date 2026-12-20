import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyGames, getGameStats } from '../services/gameService'
import GameRow from '../components/history/GameRow'
import StatsStrip from '../components/history/StatsStrip'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

const PAGE_SIZE = 20

export default function HistoryPage() {
  const [games, setGames] = useState([])
  const [stats, setStats] = useState(null)
  const [hasMore, setHasMore] = useState(false)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([getMyGames({ limit: PAGE_SIZE }), getGameStats()])
      .then(([list, s]) => {
        if (cancelled) return
        setGames(list.games)
        setHasMore(list.hasMore)
        setStats(s)
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [])

  async function loadMore() {
    setLoadingMore(true)
    try {
      const list = await getMyGames({ limit: PAGE_SIZE, offset: games.length })
      setGames((prev) => [...prev, ...list.games])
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
                className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 font-semibold text-bg transition hover:brightness-110"
              >
                Play a game
              </Link>
            </EmptyState>
          ) : (
            <>
              <ul className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
                {games.map((g) => (
                  <li key={g.id}>
                    <GameRow game={g} />
                  </li>
                ))}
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