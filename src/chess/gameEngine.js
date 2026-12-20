import { Chess } from 'chess.js'

// Pure helpers around chess.js. No React in this file.

export const createChess = () => new Chess()

export function getLegalTargets(chess, square) {
  return chess.moves({ square, verbose: true }).map((m) => m.to)
}

export function isPromotionMove(chess, from, to) {
  return chess.moves({ square: from, verbose: true }).some((m) => m.to === to && m.promotion)
}

// chess.js throws on illegal moves; we turn that into null.
export function attemptMove(chess, { from, to, promotion }) {
  try {
    return chess.move({ from, to, promotion })
  } catch {
    return null
  }
}

export function getKingSquare(chess, color) {
  for (const row of chess.board()) {
    for (const cell of row) {
      if (cell && cell.type === 'k' && cell.color === color) return cell.square
    }
  }
  return null
}

export function getLastMove(chess) {
  const history = chess.history({ verbose: true })
  const last = history[history.length - 1]
  return last ? { from: last.from, to: last.to } : null
}

// result: 'white' | 'black' | 'draw' | null
export function getGameStatus(chess) {
  const turn = chess.turn()
  if (chess.isCheckmate()) {
    return { over: true, result: turn === 'w' ? 'black' : 'white', termination: 'checkmate', check: true }
  }
  const draw = (termination) => ({ over: true, result: 'draw', termination, check: false })
  if (chess.isStalemate()) return draw('stalemate')
  if (chess.isInsufficientMaterial()) return draw('insufficient_material')
  if (chess.isThreefoldRepetition()) return draw('threefold_repetition')
  if (chess.isDrawByFiftyMoves()) return draw('fifty_move_rule')
  return { over: false, result: null, termination: null, check: chess.isCheck() }
}