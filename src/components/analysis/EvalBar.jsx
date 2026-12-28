import { formatScore, winPercent } from '../../chess/evaluation'

// line: the engine's top line, or null. result: 'white' | 'black' | 'draw' when the game is over here.
export default function EvalBar({ line, result = null, orientation = 'white' }) {
  let percent = 50
  let label = '–'
  if (result === 'white') {
    percent = 100
    label = '1-0'
  } else if (result === 'black') {
    percent = 0
    label = '0-1'
  } else if (result === 'draw') {
    label = '½'
  } else if (line) {
    percent = winPercent(line)
    label = formatScore(line).replace(/^[+−]/, '')
  }

  const whiteBottom = orientation === 'white'
  const whiteAhead = percent >= 50
  const labelAtBottom = whiteAhead === whiteBottom // the label sits at the end of the side that is ahead

  return (
    <div
      role="img"
      aria-label={`Engine evaluation ${label}`}
      className="relative w-5 shrink-0 overflow-hidden rounded bg-[#1B1F2A] sm:w-6"
    >
      <div
        className={`absolute inset-x-0 bg-board-light transition-[height] duration-300 ${whiteBottom ? 'bottom-0' : 'top-0'}`}
        style={{ height: `${percent}%` }}
      />
      <span
        className={`absolute inset-x-0 py-1 text-center text-[9px] font-bold leading-none tabular-nums sm:text-[10px] ${
          labelAtBottom ? 'bottom-0' : 'top-0'
        } ${whiteAhead ? 'text-bg' : 'text-ink'}`}
      >
        {label}
      </span>
    </div>
  )
}
