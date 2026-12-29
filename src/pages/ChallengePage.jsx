import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  getChallenge,
  acceptChallenge,
  cancelChallenge,
  friendlyError,
} from '../services/onlineGameService'
import { CATEGORIES, formatTimeControl } from '../chess/timeControls'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import LevelPicker from '../components/lobby/LevelPicker'

// What the *viewer* will play, given the creator's choice.
function yourColor(challenge) {
  if (challenge.color_pref === 'random') return 'Random colour'
  const creatorColor = challenge.color_pref
  if (challenge.is_mine) return creatorColor === 'white' ? 'You play White' : 'You play Black'
  return creatorColor === 'white' ? 'You play Black' : 'You play White'
}

export default function ChallengePage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState({ code: null, challenge: null, failed: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [needsLevel, setNeedsLevel] = useState(false)

  useEffect(() => {
    let cancelled = false
    getChallenge(code)
      .then((challenge) => !cancelled && setResult({ code, challenge, failed: false }))
      .catch(() => !cancelled && setResult({ code, challenge: null, failed: true }))
    return () => {
      cancelled = true
    }
  }, [code])

  const settled = result.code === code
  const challenge = result.challenge

  async function handleAccept() {
    setError('')
    setBusy(true)
    try {
      const gameId = await acceptChallenge(code)
      navigate(`/game/${gameId}`)
    } catch (err) {
      if (err.code === 'starting_level_required') setNeedsLevel(true)
      else setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleCancel() {
    setBusy(true)
    try {
      await cancelChallenge(code)
      navigate('/play')
    } catch (err) {
      setError(friendlyError(err))
      setBusy(false)
    }
  }

  if (!settled) {
    return (
      <div className="max-w-md space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }
  if (result.failed) {
    return <EmptyState title="Couldn’t load this challenge" message="Check your connection and try again." />
  }
  if (!challenge) {
    return <EmptyState title="Challenge not found" message="This link doesn’t match any challenge." />
  }

  if (needsLevel) {
    return (
      <div className="max-w-md">
        <LevelPicker
          onChosen={() => {
            setNeedsLevel(false)
            handleAccept()
          }}
        />
      </div>
    )
  }

  const { creator } = challenge
  const unavailable = {
    accepted: 'This challenge has already been accepted.',
    cancelled: 'This challenge was cancelled.',
    expired: 'This challenge has expired.',
  }[challenge.status]

  return (
    <div className="max-w-md space-y-6">
      <h1 className="font-display text-3xl font-bold">
        {challenge.is_mine ? 'Your challenge' : 'You’ve been challenged'}
      </h1>

      <div className="space-y-4 rounded-xl border border-white/10 bg-surface p-5">
        <div className="flex items-center gap-3">
          <Avatar profile={creator} size="md" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{creator.display_name}</p>
            <p className="text-sm text-muted">@{creator.username}</p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-muted">Time control</dt>
            <dd className="font-semibold">
              {formatTimeControl(challenge.time_control)} · {CATEGORIES[challenge.category].label}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Game type</dt>
            <dd className="font-semibold">{challenge.rated ? 'Rated' : 'Casual'}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted">Colour</dt>
            <dd className="font-semibold">{yourColor(challenge)}</dd>
          </div>
        </dl>
      </div>

      {error && <p role="alert" className="text-sm text-highlight">{error}</p>}

      {unavailable && (
        <>
          <p className="text-muted">{unavailable}</p>
          {challenge.status === 'accepted' && challenge.is_mine && challenge.game_id ? (
            <Link
              to={`/game/${challenge.game_id}`}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-flame shadow-[0_10px_28px_-10px_rgba(255,122,47,0.75)] px-5 font-semibold text-bg transition hover:brightness-110"
            >
              Go to the game
            </Link>
          ) : (
            <Link to="/play" className="text-accent hover:underline">Back to the lobby</Link>
          )}
        </>
      )}

      {!unavailable && challenge.is_mine && (
        <>
          <p className="text-muted">
            Send this link to a friend. The game starts as soon as they accept.
          </p>
          <Button variant="ghost" className="w-full" loading={busy} onClick={handleCancel}>
            Cancel challenge
          </Button>
        </>
      )}

      {!unavailable && !challenge.is_mine && (
        <Button className="w-full" loading={busy} onClick={handleAccept}>
          Accept challenge
        </Button>
      )}
    </div>
  )
}