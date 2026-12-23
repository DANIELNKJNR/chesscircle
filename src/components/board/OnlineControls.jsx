import { useConfirm } from '../../hooks/useConfirm'
import Button from '../ui/Button'
import { FlipIcon, FlagIcon, DrawIcon, SoundOnIcon, SoundOffIcon } from '../ui/icons'

const compactBase =
  'flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium transition-colors disabled:opacity-40'

function Action({ compact, icon: Icon, label, short, armedLabel, armed = false, onClick, disabled }) {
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
      variant="ghost"
      disabled={disabled}
      onClick={onClick}
      className={armed ? 'border-highlight text-highlight' : ''}
    >
      {armed ? armedLabel : label}
    </Button>
  )
}

export default function OnlineControls({
  compact = false,
  canOfferDraw,
  resignLabel,
  onFlip,
  onOfferDraw,
  onResign,
  soundOn,
  onToggleSound,
}) {
  const [resignArmed, pressResign] = useConfirm(onResign)

  return (
    <div className={compact ? 'grid grid-cols-4 gap-1' : 'grid grid-cols-2 gap-2.5'}>
      <Action compact={compact} icon={FlipIcon} label="Flip board" short="Flip" onClick={onFlip} />
      <Action compact={compact} icon={DrawIcon} label="Offer draw" short="Draw" onClick={onOfferDraw} disabled={!canOfferDraw} />
      <Action
        compact={compact}
        icon={FlagIcon}
        label={resignLabel}
        short={resignLabel}
        armedLabel={`Confirm ${resignLabel.toLowerCase()}?`}
        armed={resignArmed}
        onClick={pressResign}
      />
      <Action
        compact={compact}
        icon={soundOn ? SoundOnIcon : SoundOffIcon}
        label={soundOn ? 'Sound on' : 'Sound off'}
        short={soundOn ? 'Sound' : 'Muted'}
        onClick={onToggleSound}
      />
    </div>
  )
}