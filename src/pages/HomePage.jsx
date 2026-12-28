import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectProfile, selectUser } from '../features/auth/authSlice'
import { useRatings } from '../hooks/useRatings'
import { getMyGames, getMyStats, opponentIds } from '../services/gameService'
import { getPlayers } from '../services/onlineGameService'
import GameRow from '../components/history/GameRow'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

function RatingTile({ label, rating }) {
  const settling = !!rating && rating.deviation > 110
  return (
    <div className="rounded-xl border border-white/10 bg-bg/60 p-3.5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-display text-2xl font-bold">
        {rating ? Math.round(rating.rating) : '—'}
        {settling && <span title="Still settling" className="text-muted">?</span>}
      </dd>
    </div>
  )
}

export default function HomePage() {
  const profile = useSelector(selectProfile)
  const userId = useSelector(selectUser)?.id
  const { status: ratingStatus, ratings } = useRatings(userId)
  const [data, setData] = useState({ status: 'loading', games: [], stats: null, players: {} })

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    async function load() {
      try {
        const [list, stats] = await Promise.all([getMyGames({ limit: 3 }), getMyStats()])
        const ids = opponentIds(list.games, userId)
        const rows = ids.length > 0 ? await getPlayers(ids) : []
        if (!cancelled) {
          setData({
            status: 'ready',
            games: list.games,
            stats,
            players: Object.fromEntries(rows.map((p) => [p.id, p])),
          })
        }
      } catch {
        if (!cancelled) setData({ status: 'error', games: [], stats: null, players: {} })
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [userId])

  const { stats } = data

  return (
    <div className="max-w-3xl space-y-8">
      <section>
        <p className="text-muted">Welcome back</p>
        {profile ? (
          <h1 className="font-display text-3xl font-bold">{profile.display_name}</h1>
        ) : (
          <Skeleton className="mt-1 h-9 w-48" />
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-surface p-5 shadow-[0_0_80px_-30px_rgba(137,115,255,0.45)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">Ready for a game?</h2>
            <p className="mt-1 text-muted">Play a match online, or challenge a friend with a link.</p>
          </div>
          <Link
            to="/play"
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-accent px-7 font-semibold text-bg transition hover:brightness-110"
          >
            Play now
          </Link>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3">
          <RatingTile label="Blitz" rating={ratings?.blitz} />
          <RatingTile label="Rapid" rating={ratings?.rapid} />
        </dl>
        {ratingStatus === 'ready' && !ratings && (
          <p className="mt-3 text-sm text-muted">
            Pick your starting level in <Link to="/play" className="text-accent hover:underline">Play</Link> to get rated.
          </p>
        )}
      </section>

      {stats && stats.online_total > 0 && (
        <section aria-label="Online record" className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <h2 className="font-display text-lg font-semibold">Online record</h2>
          <p className="text-muted">
            <span className="font-semibold text-success">{stats.wins} won</span> ·{' '}
            <span className="font-semibold text-ink">{stats.draws} drawn</span> ·{' '}
            <span className="font-semibold text-highlight">{stats.losses} lost</span>
          </p>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold">Recent games</h2>
          {data.games.length > 0 && (
            <Link to="/history" className="text-sm text-accent hover:underline">View all</Link>
          )}
        </div>

        {data.status === 'loading' && (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {data.status === 'error' && (
          <EmptyState title="Couldn’t load recent games" message="Check your connection and refresh." />
        )}
        {data.status === 'ready' && data.games.length === 0 && (
          <EmptyState title="No games yet" message="Your finished games will appear here." />
        )}
        {data.games.length > 0 && (
          <ul className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
            {data.games.map((g) => {
              const oppId = g.white_id === userId ? g.black_id : g.white_id
              return (
                <li key={g.id}>
                  <GameRow game={g} myId={userId} opponent={data.players[oppId]} />
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
