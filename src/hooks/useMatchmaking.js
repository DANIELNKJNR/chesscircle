import { useCallback, useEffect, useRef, useState } from 'react'
import {
  joinMatchmaking,
  matchmakingStatus,
  leaveMatchmaking,
  GameError,
} from '../services/onlineGameService'

const POLL_MS = 3000

// Joins the queue, then asks the server every few seconds whether we've been paired.
// The same poll keeps our "still here" timestamp fresh and widens the rating range.
export function useMatchmaking({ onMatched }) {
  const [state, setState] = useState('idle') // idle | searching
  const [error, setError] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const searchingRef = useRef(false)
  const onMatchedRef = useRef(onMatched)

  useEffect(() => {
    onMatchedRef.current = onMatched
  })

  const handleResult = useCallback((res) => {
    if (res?.status === 'matched' || res?.status === 'in_game') {
      searchingRef.current = false
      setState('idle')
      onMatchedRef.current(res.game_id)
      return true
    }
    return false
  }, [])

  const start = useCallback(
    async ({ timeControl, rated }) => {
      setError(null)
      try {
        const res = await joinMatchmaking({ timeControl, rated })
        if (handleResult(res)) return
        searchingRef.current = true
        setElapsed(0)
        setState('searching')
      } catch (err) {
        setError(err)
      }
    },
    [handleResult],
  )

  const cancel = useCallback(async () => {
    searchingRef.current = false
    setState('idle')
    try {
      await leaveMatchmaking()
    } catch {
      // the server's cleanup job removes stale queue entries anyway
    }
  }, [])

  useEffect(() => {
    if (state !== 'searching') return
    let stopped = false

    const poll = setInterval(async () => {
      try {
        const res = await matchmakingStatus()
        if (stopped || handleResult(res)) return
        if (res?.status === 'idle') {
          searchingRef.current = false
          setState('idle')
          setError(new GameError('search_expired'))
        }
      } catch {
        // a dropped request: keep trying
      }
    }, POLL_MS)
    const tick = setInterval(() => setElapsed((s) => s + 1), 1000)

    return () => {
      stopped = true
      clearInterval(poll)
      clearInterval(tick)
    }
  }, [state, handleResult])

  // Leaving the page mid-search takes you out of the queue.
  useEffect(
    () => () => {
      if (searchingRef.current) leaveMatchmaking().catch(() => {})
    },
    [],
  )

  return { state, error, elapsed, start, cancel }
}