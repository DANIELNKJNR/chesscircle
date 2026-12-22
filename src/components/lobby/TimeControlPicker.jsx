import { CATEGORIES, formatTimeControl } from '../../chess/timeControls'

export default function TimeControlPicker({ value, onChange, disabled = false }) {
  return (
    <div className="space-y-4">
      {Object.entries(CATEGORIES).map(([key, category]) => (
        <div key={key}>
          <h3 className="mb-2 text-sm font-medium text-muted">{category.label}</h3>
          <div className="grid grid-cols-3 gap-2">
            {category.controls.map((code) => {
              const active = value === code
              return (
                <button
                  key={code}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() => onChange(code)}
                  className={`min-h-12 rounded-lg border text-sm font-semibold transition-colors disabled:opacity-50 ${
                    active
                      ? 'border-accent bg-accent/15 text-ink'
                      : 'border-white/10 text-muted hover:bg-elevated hover:text-ink'
                  }`}
                >
                  {formatTimeControl(code)}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}