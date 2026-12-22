export default function RatedToggle({ rated, onChange, disabled = false }) {
  const option = (value, label) => (
    <button
      type="button"
      role="radio"
      aria-checked={rated === value}
      disabled={disabled}
      onClick={() => onChange(value)}
      className={`min-h-11 flex-1 rounded-md text-sm font-semibold transition-colors disabled:opacity-50 ${
        rated === value ? 'bg-accent text-bg' : 'text-muted hover:text-ink'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div>
      <div role="radiogroup" aria-label="Game type" className="flex gap-1 rounded-lg border border-white/10 bg-surface p-1">
        {option(true, 'Rated')}
        {option(false, 'Casual')}
      </div>
      <p className="mt-2 text-xs text-muted">
        {rated ? 'Rated games change your rating.' : 'Casual games don’t affect your rating.'}
      </p>
    </div>
  )
}