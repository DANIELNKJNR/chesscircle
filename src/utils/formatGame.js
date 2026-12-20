const TERMINATIONS = {
  checkmate: 'Checkmate',
  resignation: 'Resignation',
  stalemate: 'Stalemate',
  insufficient_material: 'Insufficient material',
  threefold_repetition: 'Threefold repetition',
  fifty_move_rule: 'Fifty-move rule',
  agreement: 'Draw agreed',
}

export const terminationLabel = (t) => TERMINATIONS[t] ?? 'Finished'

export function resultLabel(result) {
  if (result === 'white') return 'White won'
  if (result === 'black') return 'Black won'
  if (result === 'draw') return 'Draw'
  return 'Unfinished'
}

export const modeLabel = (mode) => (mode === 'online' ? 'Online' : 'Pass-and-play')

export function formatGameDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

// Full moves ("34 moves"), counted from the PGN text.
export function countMoves(pgn) {
  const results = ['1-0', '0-1', '1/2-1/2', '*']
  const plies = pgn
    .replace(/\{[^}]*\}/g, '')
    .split(/\s+/)
    .filter((t) => t && !/^\d+\.+$/.test(t) && !results.includes(t)).length
  return Math.ceil(plies / 2)
}