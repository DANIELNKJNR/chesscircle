// Turns game state into react-chessboard square styles.
// Restrained colours: the board must stay readable.

const SELECTED = 'rgba(137, 115, 255, 0.55)' // accent
const LAST_MOVE = 'rgba(242, 139, 85, 0.38)' // secondary highlight
const DOT = 'radial-gradient(circle, rgba(13, 15, 20, 0.32) 22%, transparent 24%)'
const RING = 'radial-gradient(circle, transparent 62%, rgba(13, 15, 20, 0.32) 64%)'
const CHECK =
  'radial-gradient(circle, rgba(226, 75, 75, 0.9) 0%, rgba(226, 75, 75, 0.45) 45%, transparent 72%)'

export function buildSquareStyles({ lastMove, selected, legalTargets, checkSquare, hasPieceAt }) {
  const base = {} // flat colours
  if (lastMove) {
    base[lastMove.from] = LAST_MOVE
    base[lastMove.to] = LAST_MOVE
  }
  if (selected) base[selected] = SELECTED

  const overlay = {} // gradients drawn on top
  for (const sq of legalTargets) overlay[sq] = hasPieceAt(sq) ? RING : DOT
  if (checkSquare) overlay[checkSquare] = CHECK

  // Only the `background` shorthand is used, so React never sees conflicting properties.
  const styles = {}
  for (const sq of new Set([...Object.keys(base), ...Object.keys(overlay)])) {
    styles[sq] = { background: [overlay[sq], base[sq]].filter(Boolean).join(', ') }
  }
  return styles
}