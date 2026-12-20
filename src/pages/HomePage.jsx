import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectProfile } from '../features/auth/authSlice'
import { getMyGames } from '../services/gameService'
import GameRow from '../components/history/GameRow'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

export default function HomePage() {
  const profile = useSelector(selectProfile)
  const [recent, setRecent] = useState({ status: 'loading', games: [] })

  useEffect(() => {
    let cancelled = false
    getMyGames({ limit: 3 })
      .then(({ games }) => !cancelled && setRecent({ status: 'ready', games }))
      .catch(() => !cancelled && setRecent({ status: 'error', games: [] }))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="max-w-2xl space-y-10">
      <section>
        <p className="text-muted">Welcome back</p>
        {profile ? (
          <h1 className="font-display text-3xl font-bold">{profile.display_name}</h1>
        ) : (
          <Skeleton className="mt-1 h-9 w-48" />
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Play</h2>
        <p className="text-muted">Pass-and-play on one device. Online matches arrive in Stage 2.</p>
        <Link
          to="/play"
          className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 font-semibold text-bg transition hover:brightness-110"
        >
          Open the board
        </Link>
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold">Recent games</h2>
          {recent.games.length > 0 && (
            <Link to="/history" className="text-sm text-accent hover:underline">View all</Link>
          )}
        </div>

        {recent.status === 'loading' && (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {recent.status === 'error' && (
          <EmptyState title="Couldn’t load recent games" message="Check your connection and refresh." />
        )}
        {recent.status === 'ready' && recent.games.length === 0 && (
          <EmptyState title="No games yet" message="Your finished games will appear here." />
        )}
        {recent.games.length > 0 && (
          <ul className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
            {recent.games.map((g) => (
              <li key={g.id}>
                <GameRow game={g} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}