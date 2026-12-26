import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { Chess } from 'chess.js'
import { getOnlineGame, makeMove, subscribeToGame } from '../services/onlineGameService'
import { getLegalTargets, isPromotionMove, getKingSquare } from '../chess/gameEngine'
import { buildSquareStyles } from '../chess/highlights'

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

const initialState = { status: 'loading', game: null, moves: [] }

function reducer(state, action) {
  switch (action.type) {
    case 'loaded':
      return { status: action.game ? 'ready' : 'notfound', game: action.game, moves: action.moves }
    case 'failed':
      return state.status === 'ready' ? state : { ...initialState, status: 'error' }
    case 'game':
      return state.game ? { ...state, game: { ...state.game, ...action.game } } : state
    case 'move':
      // only accept the next move in order; a gap triggers a full reload below
      if (action.move.ply !== state.moves.length + 1) return state
      return { ...state, moves: [...state.moves, action.move] }
    case 'confirmed': {
      // the server accepted our move: apply its reply directly, no refetch needed
      if (!state.game) return state
      const next = { ...state }
      if (action.move.ply === state.moves.length + 1) next.moves = [...state.moves, action.move]
      if (action.game.ply_count >= state.game.ply_count) next.game = { ...state.game, ...action.game }
      return next
    }
    default:
      return state
  }
}

const uciToSquares = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4) })

// Everything the online board needs: loading, live sync, reconnection, moving, reviewing.
// The server is the referee: moves are applied optimistically, then confirmed or undone.
export function useOnlineGame({ gameId, userId, offsetMs = 0, onOwnMove, onRejected }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [onlineIds, setOnlineIds] = useState([])
  const [presenceReady, setPresenceReady] = useState(false)
  const [selected, setSelected] = useState(null)
  const [pendingPromotion, setPendingPromotion] = useState(null)
  const [optimistic, setOptimistic] = useState(null)
  const [error, setError] = useState(null)
  const [viewPly, setViewPly] = useState(null) // null = looking at the live position

  const { game, moves } = state
  const plyCount = game?.ply_count

  const refetch = useCallback(async () => {
    try {
      const data = await getOnlineGame(gameId)
      dispatch({ type: 'loaded', game: data.game, moves: data.moves })
    } catch {
      dispatch({ type: 'failed' })
    }
  }, [gameId])

  // First load
  useEffect(() => {
    let cancelled = false
    getOnlineGame(gameId)
      .then((data) => !cancelled && dispatch({ type: 'loaded', game: data.game, moves: data.moves }))
      .catch(() => !cancelled && dispatch({ type: 'failed' }))
    return () => {
      cancelled = true
    }
  }, [gameId])

  // Live updates. Every (re)connection reloads the game, so nothing missed while offline is lost.
  useEffect(() => {
    if (!userId) return
    return subscribeToGame({
      gameId,
      userId,
      onGame: (row) => dispatch({ type: 'game', game: row }),
      onMove: (move) => dispatch({ type: 'move', move }),
      onPresence: (ids) => {
        setOnlineIds(ids)
        setPresenceReady(true)
      },
      onStatus: (status) => {
        if (status === 'SUBSCRIBED') refetch()
      },
    })
  }, [gameId, userId, refetch])

  // Coming back to the tab or regaining internet: resync.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') refetch()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', refetch)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', refetch)
    }
  }, [refetch])

  // Safety net: if the game says it has more moves than we hold, reload.
  useEffect(() => {
    if (plyCount === undefined || plyCount === moves.length) return
    const t = setTimeout(refetch, 800)
    return () => clearTimeout(t)
  }, [plyCount, moves.length, refetch])

  // Safety net: never leave the board locked waiting for the server.
  useEffect(() => {
    if (!optimistic) return
    const t = setTimeout(() => {
      setOptimistic(null)
      refetch()
    }, 6000)
    return () => clearTimeout(t)
  }, [optimistic, refetch])

  const myColor = game
    ? game.white_id === userId
      ? 'white'
      : game.black_id === userId
        ? 'black'
        : null
    : null

  const liveFen = moves.length > 0 ? moves[moves.length - 1].fen_after : START_FEN
  const liveChess = useMemo(() => new Chess(liveFen), [liveFen])
  const optimisticActive = !!optimistic && optimistic.baseLen === moves.length
  const isLive = viewPly === null || viewPly >= moves.length
  const shownPly = isLive ? moves.length : viewPly
  const turnColor = moves.length % 2 === 0 ? 'white' : 'black'

  // The position on screen: an older move while reviewing, our not-yet-confirmed move, or the live position.
  const displayFen = !isLive
    ? shownPly === 0
      ? START_FEN
      : moves[shownPly - 1].fen_after
    : optimisticActive
      ? optimistic.fen
      : liveFen

  let lastMove = null
  if (!isLive) {
    lastMove = shownPly > 0 ? uciToSquares(moves[shownPly - 1].uci) : null
  } else if (optimisticActive) {
    lastMove = { from: optimistic.from, to: optimistic.to }
  } else if (moves.length > 0) {
    lastMove = uciToSquares(moves[moves.length - 1].uci)
  }

  const checkSquare = useMemo(() => {
    try {
      const c = new Chess(displayFen)
      return c.isCheck() ? getKingSquare(c, c.turn()) : null
    } catch {
      return null
    }
  }, [displayFen])

  const canMove =
    state.status === 'ready' &&
    game.status === 'active' &&
    myColor !== null &&
    turnColor === myColor &&
    isLive &&
    !optimisticActive

  const legalTargets = canMove && selected ? getLegalTargets(liveChess, selected) : []

  const squareStyles = buildSquareStyles({
    lastMove,
    selected: canMove ? selected : null,
    legalTargets,
    checkSquare,
    hasPieceAt: (sq) => !!liveChess.get(sq),
  })

  // Plays the move on the board immediately, then asks the server to confirm it.
  function submitMove(from, to, promotion) {
    const probe = new Chess(liveFen)
    let move
    try {
      move = probe.move({ from, to, promotion })
    } catch {
      setSelected(null)
      return false
    }
    const baseLen = moves.length
    setOptimistic({ baseLen, from, to, fen: probe.fen(), at: Date.now() + offsetMs })
    setSelected(null)
    setPendingPromotion(null)
    setError(null)
    onOwnMove?.({ san: move.san, ply: baseLen + 1 })

    makeMove({ gameId, from, to, promotion })
      .then((res) => {
        const patch = {
          fen: res.fen,
          ply_count: res.ply,
          white_time_ms: res.white_time_ms,
          black_time_ms: res.black_time_ms,
        }
        if (res.last_move_at) patch.last_move_at = res.last_move_at
        if (res.finished) {
          patch.status = 'finished'
          patch.result = res.result
          patch.termination = res.termination
        }
        dispatch({
          type: 'confirmed',
          game: patch,
          move: {
            ply: res.ply,
            san: move.san,
            uci: from + to + (promotion ?? ''),
            fen_after: res.fen,
            white_time_ms: res.white_time_ms,
            black_time_ms: res.black_time_ms,
          },
        })
        setOptimistic(null)
        if (res.finished) refetch() // pick up the saved move text and rating changes
      })
      .catch((err) => {
        setOptimistic(null) // the server said no: the piece snaps back
        setError(err)
        onRejected?.(err)
        refetch()
      })
    return true
  }

  // Shared by drag-and-drop and tap-to-move. Returns whether the board should keep the move.
  function requestMove(from, to) {
    if (!canMove) return false
    if (isPromotionMove(liveChess, from, to)) {
      setPendingPromotion({ from, to })
      setSelected(null)
      return false // the piece snaps back until a promotion piece is chosen
    }
    return submitMove(from, to)
  }

  function selectSquare(square) {
    if (!canMove) return
    if (selected && legalTargets.includes(square)) {
      requestMove(selected, square)
      return
    }
    const piece = liveChess.get(square)
    const own = piece && piece.color === myColor[0]
    setSelected(own && square !== selected ? square : null)
  }

  function choosePromotion(piece) {
    if (pendingPromotion) submitMove(pendingPromotion.from, pendingPromotion.to, piece)
  }

  const goToPly = useCallback(
    (n) => {
      const clamped = Math.max(0, Math.min(moves.length, n))
      setViewPly(clamped >= moves.length ? null : clamped)
      setSelected(null)
    },
    [moves.length],
  )

  return {
    status: state.status,
    game,
    moves,
    sanMoves: moves.map((m) => m.san),
    myColor,
    displayFen,
    squareStyles,
    checkSquare,
    canMove,
    isLive,
    shownPly,
    optimistic,
    optimisticActive,
    onlineIds,
    presenceReady,
    pendingPromotion,
    error,
    refetch,
    selectSquare,
    requestMove,
    choosePromotion,
    cancelPromotion: () => setPendingPromotion(null),
    goToPly,
  }
}