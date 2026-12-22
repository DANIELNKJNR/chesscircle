import { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { selectUser } from '../../features/auth/authSlice'
import Button from '../ui/Button'
import { formatTimeControl } from '../../chess/timeControls'
import {
  createChallenge,
  cancelChallenge,
  getMyOpenChallenges,
  getActiveGame,
  friendlyError,
} from '../../services/onlineGameService'

const COLORS = [
  { id: 'random', label: 'Random' },
  { id: 'white', label: 'I play White' },
  { id: 'black', label: 'I play Black' },
]

const linkFor = (code) => `${window.location.origin}/challenge/${code}`

export default function ChallengePanel({ timeControl, rated, onGameStarted }) {
  const userId = useSelector(selectUser)?.id
  const [colorPref, setColorPref] = useState('random')
  const [challenges, setChallenges] = useState([])
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copiedCode, setCopiedCode] = useState(null)

  const refresh = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let cancelled = false
    getMyOpenChallenges()
      .then((rows) => !cancelled && setChallenges(rows))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [version])

  // While a link is out there, watch for the moment a friend accepts and a game appears.
  useEffect(() => {
    if (challenges.length === 0 || !userId) return
    const id = setInterval(async () => {
      try {
        const game = await getActiveGame(userId)
        if (game) onGameStarted(game.id)
      } catch {
        // transient network error: try again next tick
      }
    }, 4000)
    return () => clearInterval(id)
  }, [challenges.length, userId, onGameStarted])

  async function handleCreate() {
    setBusy(true)
    setError('')
    try {
      await createChallenge({ timeControl, rated, colorPref })
      refresh()
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleCancel(code) {
    try {
      await cancelChallenge(code)
    } catch {
      // already gone: the refresh below shows the truth
    }
    refresh()
  }

  async function handleCopy(code) {
    try {
      await navigator.clipboard.writeText(linkFor(code))
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch {
      setError('Couldn’t copy automatically. Press and hold the link to copy it.')
    }
  }

  function handleShare(code) {
    navigator
      .share({ title: 'ChessCircle challenge', text: 'Play me on ChessCircle!', url: linkFor(code) })
      .catch(() => {})
  }

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Your colour" className="flex gap-1 rounded-lg border border-white/10 bg-surface p-1">
        {COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={colorPref === c.id}
            onClick={() => setColorPref(c.id)}
            className={`min-h-11 flex-1 rounded-md text-sm font-semibold transition-colors ${
              colorPref === c.id ? 'bg-elevated text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <Button variant="ghost" className="w-full" loading={busy} onClick={handleCreate}>
        Create challenge link · {formatTimeControl(timeControl)} · {rated ? 'Rated' : 'Casual'}
      </Button>

      {error && <p role="alert" className="text-sm text-highlight">{error}</p>}

      {challenges.length > 0 && (
        <ul className="space-y-3">
          {challenges.map((c) => (
            <li key={c.code} className="rounded-xl border border-white/10 bg-surface p-4">
              <p className="font-semibold">
                {formatTimeControl(c.time_control)} · {c.rated ? 'Rated' : 'Casual'}
                <span className="font-normal text-muted">
                  {' '}· {c.color_pref === 'random' ? 'random colours' : `you play ${c.color_pref}`}
                </span>
              </p>
              <p className="mt-1 truncate text-xs text-muted">{linkFor(c.code)}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button className="min-h-10 px-4 text-sm" onClick={() => handleCopy(c.code)}>
                  {copiedCode === c.code ? 'Copied!' : 'Copy link'}
                </Button>
                {typeof navigator.share === 'function' && (
                  <Button variant="ghost" className="min-h-10 px-4 text-sm" onClick={() => handleShare(c.code)}>
                    Share
                  </Button>
                )}
                <Button variant="ghost" className="min-h-10 px-4 text-sm" onClick={() => handleCancel(c.code)}>
                  Cancel
                </Button>
              </div>
            </li>
          ))}
          <li className="text-xs text-muted">
            The game starts when your friend opens the link and accepts. Links expire after 24 hours.
          </li>
        </ul>
      )}
    </div>
  )
}