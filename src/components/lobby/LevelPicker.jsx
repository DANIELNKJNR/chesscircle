import { useState } from 'react'
import Button from '../ui/Button'
import { setStartingLevel, friendlyError } from '../../services/onlineGameService'

const LEVELS = [
  { id: 'new', label: 'New to chess', hint: 'I’m just learning the rules', start: 400 },
  { id: 'beginner', label: 'Beginner', hint: 'I know the rules and play now and then', start: 800 },
  { id: 'intermediate', label: 'Intermediate', hint: 'I play regularly and know some tactics', start: 1200 },
  { id: 'advanced', label: 'Advanced', hint: 'I study chess and play competitively', start: 1600 },
  { id: 'expert', label: 'Expert', hint: 'I’m a strong, tournament-level player', start: 2000 },
]

export default function LevelPicker({ onChosen }) {
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await setStartingLevel(selected)
      onChosen()
    } catch (err) {
      if (err.code === 'starting_level_already_set') onChosen()
      else setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold">How experienced are you?</h2>
        <p className="mt-1 text-muted">
          This sets your starting rating. Be honest: it adjusts quickly once you play, and it can’t be changed later.
        </p>
      </div>

      <div role="radiogroup" aria-label="Experience level" className="space-y-2">
        {LEVELS.map((level) => {
          const active = selected === level.id
          return (
            <button
              key={level.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelected(level.id)}
              className={`flex min-h-16 w-full items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left transition-colors ${
                active ? 'border-accent bg-accent/15' : 'border-white/10 hover:bg-elevated'
              }`}
            >
              <span>
                <span className="block font-semibold">{level.label}</span>
                <span className="block text-sm text-muted">{level.hint}</span>
              </span>
              <span className="font-display text-lg font-bold text-muted">{level.start}</span>
            </button>
          )
        })}
      </div>

      {error && <p role="alert" className="text-sm text-highlight">{error}</p>}
      <Button className="w-full" disabled={!selected} loading={busy} onClick={confirm}>
        Confirm level
      </Button>
    </div>
  )
}