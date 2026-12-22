import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser } from '../../features/auth/authSlice'
import { getActiveGame } from '../../services/onlineGameService'

// Appears on any page while you have a live online game.
export default function ActiveGameBanner() {
  const { pathname } = useLocation()
  const userId = useSelector(selectUser)?.id
  const [gameId, setGameId] = useState(null)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    getActiveGame(userId)
      .then((game) => !cancelled && setGameId(game ? game.id : null))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [userId, pathname])

  if (!gameId) return null

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pt-4">
      <Link
        to={`/game/${gameId}`}
        className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 transition-colors hover:bg-accent/20"
      >
        <span className="flex items-center gap-2.5 font-semibold">
          <span className="h-2 w-2 rounded-full bg-success" />
          Game in progress
        </span>
        <span className="text-sm font-semibold text-accent">Resume →</span>
      </Link>
    </div>
  )
}