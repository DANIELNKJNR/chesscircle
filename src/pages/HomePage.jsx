import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectProfile, selectUser } from '../features/auth/authSlice'
import { useRatings } from '../hooks/useRatings'
import { getMyGames, getMyStats, opponentIds } from '../services/gameService'
import { getPlayers } from '../services/onlineGameService'
import GameRow from '../components/history/GameRow'
import HeroBoard from '../components/home/HeroBoard'
import Avatar from '../components/ui/Avatar'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import { BoardIcon, FlipIcon, HistoryIcon, UserIcon } from '../components/ui/icons'

const ACTIONS = [
  { to: '/play', title: 'Play online', text: 'Quick match or a friend link', icon: BoardIcon, tone: 'text-flame' },
  { to: '/play/local', title: 'Pass-and-play', text: 'Two players, one device', icon: FlipIcon, tone: 'text-accent' },
  { to: '/history', title: 'Game history', text: 'Replay and analyse', icon: HistoryIcon, tone: 'text-success' },
  { to: '/profile', title: 'Your profile', text: 'Photo, bio and ratings', icon: UserIcon, tone: 'text-ice' },
]

// A "?" marks a rating that is still settling (few games played).
function RatingTile({ label, rating, dot }) {
  const settling = !!rating && rating.deviation > 110
  return (
    <div className="rounded-xl bg-white/[0.04] p-3.5 ring-1 ring-white/10">
      <dt className="flex items-center gap-2 text-sm text-muted">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        {label}
      </dt>
      <dd className="mt-1 font-display text-2xl font-bold">
        {rating ? Math.round(rating.rating) : '—'}
        {settling && <span title="Still settling" className="text-muted">?</span>}
      </dd>
    </div>
  )
}

function RecordBar({ stats }) {
  const total = stats.wins + stats.draws + stats.losses
  if (total === 0) return null
  const pct = (n) => `${(n / total) * 100}%`
  return (
    <div>
      <div
        role="img"
        aria-label={`${stats.wins} won, ${stats.draws} drawn, ${stats.losses} lost`}
        className="flex h-2 overflow-hidden rounded-full bg-white/10"
      >
        <div className="bg-success" style={{ width: pct(stats.wins) }} />
        <div className="bg-muted/60" style={{ width: pct(stats.draws) }} />
        <div className="bg-flame" style={{ width: pct(stats.losses) }} />
      </div>
      <p className="mt-2 text-sm text-muted">
        <span className="font-semibold text-success">{stats.wins} won</span> ·{' '}
        <span className="font-semibold text-ink">{stats.draws} drawn</span> ·{' '}
        <span className="font-semibold text-flame">{stats.losses} lost</span>
      </p>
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
  const hasOnlineGames = !!stats && stats.online_total > 0

  return (
    <div className="w-full min-w-0 max-w-6xl space-y-6">
      <header>
        <p className="eyebrow">Make your next move</p>
        {profile ? (
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Welcome back, {profile.display_name}</h1>
        ) : (
          <Skeleton className="mt-2 h-10 w-72 max-w-full" />
        )}
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Hero */}
        <section className="glass relative min-w-0 overflow-hidden rounded-2xl p-6 sm:p-8 xl:col-start-1">
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="eyebrow">Chess is better together</p>
              <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
                Your next game
                <br />
                starts here.
              </h2>
              <p className="mt-3 max-w-md text-muted">
                Play rated, challenge a friend, then talk it through on voice.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/play"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg bg-flame px-7 font-semibold text-bg shadow-[0_10px_28px_-10px_rgba(255,122,47,0.75)] transition hover:brightness-110"
                >
                  Play now
                </Link>
                <Link
                  to="/play/local"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] px-6 font-semibold transition hover:bg-white/10"
                >
                  Pass-and-play
                </Link>
              </div>
            </div>
            <div className="hidden sm:block">
              <HeroBoard />
            </div>
          </div>
        </section>

        {/* Your journey */}
        <section className="glass min-w-0 rounded-2xl p-5 xl:col-start-2 xl:row-span-3 xl:row-start-1 xl:self-start">
          <p className="eyebrow">Your journey</p>
          <div className="mt-4 flex items-center gap-3">
            <Avatar profile={profile} size="md" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{profile?.display_name ?? ' '}</p>
              <p className="truncate text-sm text-muted">{profile ? `@${profile.username}` : ' '}</p>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3">
            {ratingStatus === 'loading' ? (
              <>
                <Skeleton className="h-[72px]" />
                <Skeleton className="h-[72px]" />
              </>
            ) : (
              <>
                <RatingTile label="Blitz" rating={ratings?.blitz} dot="bg-flame" />
                <RatingTile label="Rapid" rating={ratings?.rapid} dot="bg-ice" />
              </>
            )}
          </dl>

          {ratingStatus === 'ready' && !ratings && (
            <p className="mt-3 text-sm text-muted">
              Pick your starting level in <Link to="/play" className="text-accent hover:underline">Play</Link> to get rated.
            </p>
          )}

          <div className="mt-5">
            {hasOnlineGames ? (
              <RecordBar stats={stats} />
            ) : (
              <p className="text-sm text-muted">Finish an online game to start your record.</p>
            )}
          </div>

          <Link to="/profile" className="mt-5 block text-sm font-semibold text-accent hover:underline">
            View profile →
          </Link>
        </section>

        {/* Quick actions */}
        <section aria-label="Quick actions" className="grid min-w-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-3 sm:grid-cols-[repeat(4,minmax(0,1fr))] xl:col-start-1">
          {ACTIONS.map(({ to, title, text, icon: Icon, tone }) => (
            <Link
              key={to}
              to={to}
              className="panel flex flex-col gap-2 rounded-xl p-4 transition hover:-translate-y-0.5 hover:border-white/20"
            >
              <Icon className={tone} size={22} />
              <span className="font-semibold">{title}</span>
              <span className="text-xs text-muted">{text}</span>
            </Link>
          ))}
        </section>

        {/* Recent games */}
        <section className="min-w-0 space-y-3 xl:col-start-1">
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
            <ul className="panel divide-y divide-white/10 overflow-hidden rounded-xl">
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
    </div>
  )
}
