import { useCallback, useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'
import { saveLocalGame } from '../services/gameService'

// Saves a game once when it finishes.
// saveState: idle | saving | saved | error. savedGameId is set once saved.
//
// The state is derived: each save attempt has a `key`, and the stored result only counts
// if it belongs to the current key. This avoids resetting state inside an effect.
export function useSaveFinishedGame({ status, pgn, fen, moveCount }) {
  const userId = useSelector(selectUser)?.id
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState({ key: null, state: 'idle', id: null })
  const submittedKey = useRef(null) // guards against double saves (React StrictMode runs effects twice in dev)

  const key = status.over && userId && moveCount > 0 ? `${pgn}|${status.termination}|${attempt}` : null

  useEffect(() => {
    if (!key) {
      submittedKey.current = null
      return
    }
    if (submittedKey.current === key) return
    submittedKey.current = key

    saveLocalGame({
      userId,
      result: status.result,
      termination: status.termination,
      pgn,
      finalFen: fen,
    })
      .then((id) => setOutcome({ key, state: 'saved', id }))
      .catch(() => setOutcome({ key, state: 'error', id: null }))
  }, [key, userId, status.result, status.termination, pgn, fen])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])

  let saveState = 'idle'
  let savedGameId = null
  if (key) {
    if (outcome.key === key) {
      saveState = outcome.state
      savedGameId = outcome.id
    } else {
      saveState = 'saving'
    }
  }

  return { saveState, savedGameId, retry }
}