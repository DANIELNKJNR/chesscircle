const START = { p: 8, n: 2, b: 2, r: 2, q: 1 }
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const ORDER = ['q', 'r', 'b', 'n', 'p']

function countPieces(fen) {
  const white = { p: 0, n: 0, b: 0, r: 0, q: 0 }
  const black = { p: 0, n: 0, b: 0, r: 0, q: 0 }
  for (const ch of fen.split(' ')[0]) {
    const lower = ch.toLowerCase()
    if (!(lower in white)) continue // skips kings, digits and slashes
    if (ch === lower) black[lower] += 1
    else white[lower] += 1
  }
  return { white, black }
}

// Which pieces of this side are gone. Promotions are accounted for, so a promoted
// pawn doesn't show up as a "captured pawn".
function missing(current) {
  const promoted = ['n', 'b', 'r', 'q'].reduce((sum, t) => sum + Math.max(0, current[t] - START[t]), 0)
  const out = []
  for (const t of ORDER) {
    const gone = t === 'p' ? Math.max(0, START.p - current.p - promoted) : Math.max(0, START[t] - current[t])
    for (let i = 0; i < gone; i++) out.push(t)
  }
  return out
}

// advantage > 0 means White is ahead on material.
export function getMaterial(fen) {
  const { white, black } = countPieces(fen)
  const score = (c) => ORDER.reduce((sum, t) => sum + c[t] * VALUE[t], 0)
  return {
    capturedByWhite: missing(black),
    capturedByBlack: missing(white),
    advantage: score(white) - score(black),
  }
}