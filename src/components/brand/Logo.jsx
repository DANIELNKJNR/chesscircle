import { useId } from 'react'

export default function Logo({ size = 28, showWordmark = true }) {
  const gradientId = `ring-${useId().replace(/:/g, '')}`
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8973FF" />
            <stop offset="1" stopColor="#FF7A2F" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="14" stroke={`url(#${gradientId})`} strokeWidth="2" />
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
