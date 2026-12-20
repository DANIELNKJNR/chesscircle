import { useCallback, useMemo, useState } from 'react'
import {
  createChess,
  getLegalTargets,
  isPromotionMove,
  attemptMove,
  getKingSquare,
  getLastMove,
  getGameStatus,
} from './gameEngine'
import { buildSquareStyles } from './highlights'

export function useChessGame() {
  // chess.js objects are mutable, so we keep one instance and bump `version`
  // after each change to make React re-render and recompute derived values.
  const [chess] = useState(createChess)
  const [version, setVersion] = useState(0)
  const [selected, setSelected] = useState(null)
  const [pendingPromotion, setPendingPromotion] = useState(null)
  const [manualResult, setManualResult] = useState(null) // resignation / agreed draw

  const refresh = useCallback(() => setVersion((v) => v + 1), [])

  const snapshot = useMemo(() => {
    const engineStatus = getGameStatus(chess)
    const status = manualResult ? { ...engineStatus, over: true, check: false, ...manualResult } : engineStatus
    return {
      fen: chess.fen(),
      turn: chess.turn(),
      sanMoves: chess.history(),
      pgn: chess.pgn(),
      lastMove: getLastMove(chess),
      checkSquare: status.check ? getKingSquare(chess, chess.turn()) : null,
      status,
    }
      // `version` is a deliberate trigger: chess is mutable, so we recompute after each change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chess, version, manualResult])
  
    const legalTargets = useMemo(
    () => (selected ? getLegalTargets(chess, selected) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chess, selected, version],
  )

  const squareStyles = useMemo(
    () =>
      buildSquareStyles({
        lastMove: snapshot.lastMove,
        selected,
        legalTargets,
        checkSquare: snapshot.checkSquare,
        hasPieceAt: (sq) => !!chess.get(sq),
      }),
    [chess, snapshot, selected, legalTargets],
  )

  const finishMove = useCallback(
    (from, to, promotion) => {
      const move = attemptMove(chess, { from, to, promotion })
      setSelected(null)
      setPendingPromotion(null)
      if (!move) return false
      refresh()
      return true
    },
    [chess, refresh],
  )

  // Used by both drag-and-drop and tap-to-move. Returns whether the board should keep the move.
  const requestMove = useCallback(
    (from, to) => {
      if (snapshot.status.over) return false
      if (isPromotionMove(chess, from, to)) {
        setPendingPromotion({ from, to, color: chess.turn() })
        setSelected(null)
        return false // piece snaps back; it animates across once a piece is chosen
      }
      return finishMove(from, to)
    },
    [chess, snapshot.status.over, finishMove],
  )

  const selectSquare = useCallback(
    (square) => {
      if (snapshot.status.over) return
      if (selected && legalTargets.includes(square)) {
        requestMove(selected, square)
        return
      }
      const piece = chess.get(square)
      if (piece && piece.color === chess.turn() && square !== selected) setSelected(square)
      else setSelected(null)
    },
    [chess, snapshot.status.over, selected, legalTargets, requestMove],
  )

  const choosePromotion = useCallback(
    (piece) => {
      if (pendingPromotion) finishMove(pendingPromotion.from, pendingPromotion.to, piece)
    },
    [pendingPromotion, finishMove],
  )

  const cancelPromotion = useCallback(() => setPendingPromotion(null), [])

  const undo = useCallback(() => {
    chess.undo()
    setSelected(null)
    setPendingPromotion(null)
    setManualResult(null)
    refresh()
  }, [chess, refresh])

  const reset = useCallback(() => {
    chess.reset()
    setSelected(null)
    setPendingPromotion(null)
    setManualResult(null)
    refresh()
  }, [chess, refresh])

  // Pass-and-play: the side to move resigns.
  const resign = useCallback(() => {
    setSelected(null)
    setManualResult({ result: chess.turn() === 'w' ? 'black' : 'white', termination: 'resignation' })
  }, [chess])

  const agreeDraw = useCallback(() => {
    setSelected(null)
    setManualResult({ result: 'draw', termination: 'agreement' })
  }, [])

  return {
    ...snapshot,
    squareStyles,
    pendingPromotion,
    requestMove,
    selectSquare,
    choosePromotion,
    cancelPromotion,
    undo,
    reset,
    resign,
    agreeDraw,
  }
}