import { useCallback, useEffect, useRef, useState } from 'react'
import { getGameMessages, sendGameMessage, subscribeToChat } from '../services/onlineGameService'

const EMPTY = { gameId: null, status: 'loading', messages: [], seenId: 0 }

// Loads and live-updates the chat of one game. seenId marks the newest message the player has read.
export function useGameChat({ gameId, userId, enabled, onIncoming }) {
  const [state, setState] = useState(EMPTY)
  const incomingRef = useRef(onIncoming)

  useEffect(() => {
    incomingRef.current = onIncoming
  })

  useEffect(() => {
    if (!enabled || !userId) return
    let cancelled = false

    async function load(first) {
      try {
        const rows = await getGameMessages(gameId)
        if (cancelled) return
        const lastId = rows.length ? rows[rows.length - 1].id : 0
        setState((s) =>
          s.gameId === gameId && !first
            ? { ...s, status: 'ready', messages: rows }
            : { gameId, status: 'ready', messages: rows, seenId: lastId },
        )
      } catch {
        if (!cancelled) setState((s) => (s.gameId === gameId ? s : { ...EMPTY, gameId, status: 'error' }))
      }
    }

    load(true)
    const stop = subscribeToChat({
      gameId,
      onReady: () => load(false),
      onMessage: (message) => {
        setState((s) =>
          s.gameId !== gameId || s.messages.some((m) => m.id === message.id)
            ? s
            : { ...s, messages: [...s.messages, message] },
        )
        if (message.sender_id !== userId) incomingRef.current?.(message)
      },
    })

    return () => {
      cancelled = true
      stop()
    }
  }, [gameId, userId, enabled])

  const send = useCallback(
    async (body) => {
      const row = await sendGameMessage(gameId, body)
      setState((s) =>
        s.gameId !== gameId || s.messages.some((m) => m.id === row.id)
          ? s
          : { ...s, messages: [...s.messages, row], seenId: Math.max(s.seenId, row.id) },
      )
      return row
    },
    [gameId],
  )

  const markSeen = useCallback(() => {
    setState((s) => ({
      ...s,
      seenId: s.messages.length ? s.messages[s.messages.length - 1].id : s.seenId,
    }))
  }, [])

  const current = state.gameId === gameId
  return {
    status: current ? state.status : 'loading',
    messages: current ? state.messages : [],
    seenId: current ? state.seenId : 0,
    send,
    markSeen,
  }
}
