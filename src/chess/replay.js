import { Chess } from 'chess.js'
import { getKingSquare } from './gameEngine'

// Rebuilds every position of a saved game from its PGN.
// fens[0] is the start position; fens[n] is the position after move n.
export function buildReplay(pgn) {
  const source = new Chess()
  try {
    source.loadPgn(pgn)
  } catch {
    return null
  }

  const verbose = source.history({ verbose: true })
  const walker = new Chess()
  const fens = [walker.fen()]
  const checks = [null]

  for (const move of verbose) {
    walker.move(move.san)
    fens.push(walker.fen())
    checks.push(walker.isCheck() ? getKingSquare(walker, walker.turn()) : null)
  }

  return {
    fens,
    checks,
    sans: verbose.map((m) => m.san),
    squares: verbose.map((m) => ({ from: m.from, to: m.to })),
  }
}