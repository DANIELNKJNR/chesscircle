import { useEffect, useState } from 'react'
import Button from '../ui/Button'
import { PlusIcon, UndoIcon, FlipIcon, FlagIcon, DrawIcon } from '../ui/icons'

const compactBase =
  'flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium transition-colors disabled:opacity-40'

// First tap arms the action, a second tap within 3 seconds confirms it.
function useConfirm(onConfirm, needsConfirm = true) {
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(t)
  }, [armed])

  const press = () => {
    if (!needsConfirm || armed) {
      setArmed(false)
      onConfirm()
    } else {
      setArmed(true)
    }
  }
  return [armed, press]
}

function Action({ compact, icon: Icon, label, short, armedLabel, armed = false, onClick, disabled, variant = 'ghost', className = '' }) {
  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`${compactBase} ${armed ? 'bg-elevated text-highlight' : 'text-muted hover:bg-elevated hover:text-ink'}`}
      >
        <Icon size={20} />
        <span>{armed ? 'Sure?' : short}</span>
      </button>
    )
  }
  return (
    <Button
      variant={armed ? 'ghost' : variant}
      disabled={disabled}
      onClick={onClick}
      className={`${armed ? 'border-highlight text-highlight' : ''} ${className}`}
    >
      {armed ? armedLabel : label}
    </Button>
  )
}

export default function GameControls({
  compact = false,
  gameOver,
  canUndo,
  inProgress,
  onNewGame,
  onUndo,
  onFlip,
  onResign,
  onDraw,
}) {
  const [newArmed, pressNew] = useConfirm(onNewGame, inProgress) // only asks when a game is in progress
  const [resignArmed, pressResign] = useConfirm(onResign)
  const [drawArmed, pressDraw] = useConfirm(onDraw)

  return (
    <div className={compact ? 'grid grid-cols-5 gap-1' : 'grid grid-cols-2 gap-2.5'}>
      <Action compact={compact} icon={PlusIcon} label="New game" short="New" armedLabel="Discard this game?" armed={newArmed} onClick={pressNew} variant="primary" className="col-span-2" />
      <Action compact={compact} icon={UndoIcon} label="Undo" short="Undo" onClick={onUndo} disabled={!canUndo} />
      <Action compact={compact} icon={FlipIcon} label="Flip board" short="Flip" onClick={onFlip} />
      <Action compact={compact} icon={FlagIcon} label="Resign" short="Resign" armedLabel="Confirm resign?" armed={resignArmed} onClick={pressResign} disabled={gameOver} />
      <Action compact={compact} icon={DrawIcon} label="Agree draw" short="Draw" armedLabel="Confirm draw?" armed={drawArmed} onClick={pressDraw} disabled={gameOver} />
    </div>
  )
}