// Scores are always from White's point of view: positive means White is better.
// A score looks like { type: 'cp' | 'mate', value: number }.

// Converts a score into White's chance of winning, from 0 to 100.
export function winPercent(score) {
  if (!score) return 50
  if (score.type === 'mate') return score.value > 0 ? 100 : score.value < 0 ? 0 : 50
  const cp = Math.max(-1500, Math.min(1500, score.value))
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1)
}

// "+0.3", "−1.2", "+M3" (White mates in 3), "−M2" (Black mates in 2).
export function formatScore(score) {
  if (!score) return '–'
  if (score.type === 'mate') return `${score.value > 0 ? '+' : '−'}M${Math.abs(score.value)}`
  if (score.value === 0) return '0.0'
  return `${score.value > 0 ? '+' : '−'}${(Math.abs(score.value) / 100).toFixed(1)}`
}
