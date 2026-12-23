import { useEffect } from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from '../ui/icons'

function NavButton({ icon: Icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-white/10 text-muted transition-colors hover:bg-elevated hover:text-ink disabled:opacity-40"
    >
      <Icon size={18} />
    </button>
  )
}

// Steps through the game without leaving it. enableKeys turns on ← → Home End (use on one instance only).
export default function ReviewNav({ ply, total, onChange, compact = false, enableKeys = false }) {
  useEffect(() => {
    if (!enableKeys) return
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'ArrowLeft') onChange(ply - 1)
      else if (e.key === 'ArrowRight') onChange(ply + 1)
      else if (e.key === 'Home') onChange(0)
      else if (e.key === 'End') onChange(total)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enableKeys, ply, total, onChange])

  const live = ply >= total

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <NavButton icon={ChevronLeftIcon} label="Previous move" onClick={() => onChange(ply - 1)} disabled={ply <= 0} />
        <NavButton icon={ChevronRightIcon} label="Next move" onClick={() => onChange(ply + 1)} disabled={live} />
        {!live && (
          <button
            type="button"
            onClick={() => onChange(total)}
            className="min-h-10 px-2 text-xs font-semibold text-accent"
          >
            Live
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5">
      <NavButton icon={ChevronsLeftIcon} label="First move" onClick={() => onChange(0)} disabled={ply <= 0} />
      <NavButton icon={ChevronLeftIcon} label="Previous move" onClick={() => onChange(ply - 1)} disabled={ply <= 0} />
      <NavButton icon={ChevronRightIcon} label="Next move" onClick={() => onChange(ply + 1)} disabled={live} />
      <NavButton icon={ChevronsRightIcon} label="Latest move" onClick={() => onChange(total)} disabled={live} />
      <span className="ml-auto text-xs text-muted" aria-live="off">
        {live ? 'Live' : `Move ${ply} of ${total}`}
      </span>
    </div>
  )
}