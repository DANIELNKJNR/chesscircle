export default function PlayerBar({ color, active }) {
  return (
    <div className="flex h-9 items-center justify-between px-1 md:h-11">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`h-4 w-4 rounded-sm border border-white/20 ${color === 'white' ? 'bg-board-light' : 'bg-bg'}`}
        />
        <span className="font-medium capitalize">{color}</span>
      </div>
      {active && (
        <span className="flex items-center gap-1.5 text-sm text-muted">
          <span className="h-2 w-2 rounded-full bg-success" />
          To move
        </span>
      )}
    </div>
  )
}