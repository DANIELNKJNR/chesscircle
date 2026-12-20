import { Chessboard } from 'react-chessboard'
import { useReducedMotion } from 'motion/react'

const LIGHT = { backgroundColor: '#E8E0D2' }
const DARK = { backgroundColor: '#68796D' }

// The ONLY file that talks to react-chessboard. If the library API changes, fix it here.
export default function ChessBoard({ fen, orientation = 'white', squareStyles, interactive = true, onSquareClick, onMove }) {
  const reduceMotion = useReducedMotion()

  const options = {
    id: 'chesscircle-board',
    position: fen,
    boardOrientation: orientation,
    allowDragging: interactive,
    animationDurationInMs: reduceMotion ? 0 : 180,
    lightSquareStyle: LIGHT,
    darkSquareStyle: DARK,
    squareStyles,
    boardStyle: {
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
    },
    onPieceDrop: ({ sourceSquare, targetSquare }) => {
      if (!targetSquare) return false
      return onMove(sourceSquare, targetSquare)
    },
    onSquareClick: ({ square }) => onSquareClick(square),
  }

  // touch-none stops the page scrolling while you drag a piece on a phone.
  return (
    <div className="w-full touch-none select-none">
      <Chessboard options={options} />
    </div>
  )
}