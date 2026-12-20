import { useEffect, useRef } from 'react'

// activePly + onSelect are optional (the replay page uses them).
// className replaces the default height limits so a parent can size the list.
export default function MoveList({ moves, activePly = null, onSelect = null, className = 'max-h-48 xl:max-h-80' }) {
  const containerRef = useRef(null)

  // Scroll ONLY this list, never the page (scrollIntoView would scroll the whole page).
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const active = el.querySelector('[aria-current="true"]')
    if (!active) {
      el.scrollTop = el.scrollHeight
      return
    }
    const top = active.offsetTop
    const bottom = top + active.offsetHeight
    if (top < el.scrollTop) el.scrollTop = top
    else if (bottom > el.scrollTop + el.clientHeight) el.scrollTop = bottom - el.clientHeight
  }, [moves.length, activePly])

  const rows = []
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({ number: i / 2 + 1, whitePly: i, white: moves[i], black: moves[i + 1] })
  }

  const cell = (ply, san) => {
    if (san === undefined) return <span />
    if (!onSelect) return <span className="font-medium">{san}</span>
    const active = activePly === ply + 1
    return (
      <button
        onClick={() => onSelect(ply + 1)}
        aria-current={active}
        className={`w-fit rounded px-1.5 py-0.5 text-left font-medium transition-colors hover:bg-elevated ${
          active ? 'bg-accent/25' : ''
        }`}
      >
        {san}
      </button>
    )
  }

  return (
    <div ref={containerRef} className={`relative overflow-y-auto rounded-lg border border-white/10 ${className}`}>
      {rows.length === 0 ? (
        <p className="p-4 text-sm text-muted">No moves yet.</p>
      ) : (
        <ol>
          {rows.map((r) => (
            <li key={r.number} className="grid grid-cols-[2.5rem_1fr_1fr] items-center px-3 py-1 text-sm odd:bg-surface">
              <span className="text-muted">{r.number}.</span>
              {cell(r.whitePly, r.white)}
              {cell(r.whitePly + 1, r.black)}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}