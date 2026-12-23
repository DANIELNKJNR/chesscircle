import { useEffect, useState } from 'react'
import { getPlayers, getPlayerRatings } from '../services/onlineGameService'

const EMPTY = { players: {}, ratings: {} }

// Profiles and current ratings for both players, keyed by user id.
export function useGamePlayers(gameId, whiteId, blackId, category) {
  const [data, setData] = useState({ key: null, ...EMPTY })
  const key = whiteId && blackId && category ? `${gameId}|${whiteId}|${blackId}|${category}` : null

  useEffect(() => {
    if (!key) return
    let cancelled = false
    Promise.all([getPlayers([whiteId, blackId]), getPlayerRatings([whiteId, blackId], category)])
      .then(([profiles, ratingRows]) => {
        if (cancelled) return
        setData({
          key,
          players: Object.fromEntries(profiles.map((p) => [p.id, p])),
          ratings: Object.fromEntries(ratingRows.map((r) => [r.user_id, r])),
        })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [key, whiteId, blackId, category])

  return data.key === key ? data : EMPTY
}