import { useRef } from 'react'
import { Chessboard } from 'react-chessboard'
import { useReducedMotion } from 'motion/react'

const LIGHT = { backgroundColor: '#E8E0D2' }
const DARK = { backgroundColor: '#68796D' }

// The ONLY file that talks to react-chessboard. If the library API changes, fix it here.
// arrows: [{ startSquare: 'e2', endSquare: 'e4', color: '#8973FF' }]
export default function ChessBoard({
  fen,
  orientation = 'white',
  squareStyles,
  arrows = [],
  interactive = true,
  lockTouch = true,
  boardId = 'chesscircle-board',
  onSquareClick,
  onMove,
}) {
  const reduceMotion = useReducedMotion()
  const lastTap = useRef({ square: null, time: 0 })

  // Some phones report one tap as both a piece click and a square click. Count it once.
  function handleTap(square) {
    if (!square) return
    const now = performance.now()
    if (lastTap.current.square === square && now - lastTap.current.time < 200) return
    lastTap.current = { square, time: now }
    onSquareClick(square)
  }

  const options = {
    id: boardId,
    position: fen,
    boardOrientation: orientation,
    allowDragging: interactive,
    animationDurationInMs: reduceMotion ? 0 : 180,
    lightSquareStyle: LIGHT,
    darkSquareStyle: DARK,
    squareStyles,
    arrows,
    boardStyle: {
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
    },
    onPieceDrop: ({ sourceSquare, targetSquare }) => {
      if (!targetSquare) return false
      return onMove(sourceSquare, targetSquare)
    },
    onSquareClick: ({ square }) => handleTap(square),
    onPieceClick: ({ square }) => handleTap(square),
  }

  // touch-none stops the page scrolling while you drag a piece on a phone (not wanted on decorative boards).
  return (
    <div className={`w-full select-none ${lockTouch ? 'touch-none' : ''}`}>
      <Chessboard options={options} />
    </div>
  )
}
