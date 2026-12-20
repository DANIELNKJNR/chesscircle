export default function Logo({ size = 28, showWordmark = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="14" stroke="#8973FF" strokeWidth="2" />
        <rect x="9" y="9" width="7" height="7" fill="#E8E0D2" />
        <rect x="16" y="16" width="7" height="7" fill="#E8E0D2" />
        <rect x="16" y="9" width="7" height="7" fill="#68796D" />
        <rect x="9" y="16" width="7" height="7" fill="#68796D" />
      </svg>
      {showWordmark && (
        <span className="font-display text-xl font-bold tracking-tight">
          Chess<span className="text-accent">Circle</span>
        </span>
      )}
    </div>
  )
}