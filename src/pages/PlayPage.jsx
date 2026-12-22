import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'
import { useRatings } from '../hooks/useRatings'
import { useMatchmaking } from '../hooks/useMatchmaking'
import { CATEGORIES, categoryOf, formatTimeControl } from '../chess/timeControls'
import { friendlyError } from '../services/onlineGameService'
import LevelPicker from '../components/lobby/LevelPicker'
import TimeControlPicker from '../components/lobby/TimeControlPicker'
import RatedToggle from '../components/lobby/RatedToggle'
import SearchingPanel from '../components/lobby/SearchingPanel'
import ChallengePanel from '../components/lobby/ChallengePanel'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'

// A "?" marks a rating that is still settling (few games played).
function ratingLabel(r) {
  if (!r) return '—'
  return `${Math.round(r.rating)}${r.deviation > 110 ? '?' : ''}`
}

export default function PlayPage() {
  const navigate = useNavigate()
  const userId = useSelector(selectUser)?.id
  const { status, ratings, reload } = useRatings(userId)

  const [timeControl, setTimeControl] = useState('5+0')
  const [rated, setRated] = useState(true)

  const goToGame = useCallback((gameId) => navigate(`/game/${gameId}`), [navigate])
  const mm = useMatchmaking({ onMatched: goToGame })
  const searching = mm.state === 'searching'
  const category = categoryOf(timeControl)

  let searchError = null
  if (mm.error) {
    searchError = mm.error.code === 'search_expired'
      ? 'Your search timed out. Try again.'
      : friendlyError(mm.error)
  }

  return (
    <div className="max-w-2xl space-y-10">
      <h1 className="font-display text-3xl font-bold">Play</h1>

      {status === 'loading' && (
        <div className="space-y-3">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      )}

      {status === 'error' && (
        <EmptyState title="Couldn’t load the lobby" message="Check your connection and refresh the page." />
      )}

      {status === 'ready' && !ratings && <LevelPicker onChosen={reload} />}

      {status === 'ready' && ratings && (
        <>
          <section className="space-y-5">
            <TimeControlPicker value={timeControl} onChange={setTimeControl} disabled={searching} />
            <RatedToggle rated={rated} onChange={setRated} disabled={searching} />
            <p className="text-sm text-muted">
              Your {CATEGORIES[category].label} rating:{' '}
              <span className="font-semibold text-ink">{ratingLabel(ratings[category])}</span>
              {ratings[category]?.deviation > 110 && ' (a ? means it is still settling)'}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold">Play online</h2>
            {searching ? (
              <SearchingPanel
                timeControl={timeControl}
                rated={rated}
                elapsed={mm.elapsed}
                onCancel={mm.cancel}
              />
            ) : (
              <Button className="w-full" onClick={() => mm.start({ timeControl, rated })}>
                Play {formatTimeControl(timeControl)} · {rated ? 'Rated' : 'Casual'}
              </Button>
            )}
            {searchError && <p role="alert" className="text-sm text-highlight">{searchError}</p>}
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="font-display text-lg font-semibold">Challenge a friend</h2>
              <p className="text-sm text-muted">Uses the time control and game type chosen above.</p>
            </div>
            <ChallengePanel timeControl={timeControl} rated={rated} onGameStarted={goToGame} />
          </section>
        </>
      )}

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Pass-and-play</h2>
        <p className="text-sm text-muted">Two players, one device. No account or rating needed.</p>
        <Link
          to="/play/local"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-white/10 px-5 font-semibold transition hover:bg-elevated"
        >
          Open the board
        </Link>
      </section>
    </div>
  )
}