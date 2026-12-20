import { useEffect, useRef } from 'react'

// Compact one-line move list for phones. Scrolls sideways and follows the latest move.
export default function MoveStrip({ moves }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [moves.length])

  if (moves.length === 0) {
    return <p className="flex h-8 items-center text-sm text-muted">No moves yet.</p>
  }

  const pairs = []
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({ number: i / 2 + 1, white: moves[i], black: moves[i + 1] })
  }

  return (
    <ol
      ref={ref}
      aria-label="Moves"
      className="flex h-8 items-center gap-x-4 overflow-x-auto whitespace-nowrap text-sm [scrollbar-width:none]"
    >
      {pairs.map((p) => (
        <li key={p.number} className="flex gap-1.5">
          <span className="text-muted">{p.number}.</span>
          <span className="font-medium">{p.white}</span>
          {p.black && <span className="font-medium">{p.black}</span>}
        </li>
      ))}
    </ol>
  )
}