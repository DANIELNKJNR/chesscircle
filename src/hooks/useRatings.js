import { useCallback, useEffect, useState } from 'react'
import { getRatings } from '../services/onlineGameService'

// ratings is null until the player has chosen a starting level.
export function useRatings(userId) {
  const [state, setState] = useState({ userId: null, status: 'loading', ratings: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    getRatings(userId)
      .then((rows) => {
        if (cancelled) return
        const byCategory = {}
        for (const r of rows) byCategory[r.category] = r
        setState({ userId, status: 'ready', ratings: rows.length > 0 ? byCategory : null })
      })
      .catch(() => !cancelled && setState({ userId, status: 'error', ratings: null }))
    return () => {
      cancelled = true
    }
  }, [userId, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const current = state.userId === userId
  return {
    status: current ? state.status : 'loading',
    ratings: current ? state.ratings : null,
    reload,
  }
}
