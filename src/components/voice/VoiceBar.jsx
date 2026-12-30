import Button from '../ui/Button'
import { MicIcon, MicOffIcon, PhoneOffIcon } from '../ui/icons'

const MESSAGES = {
  declined: 'Your opponent declined the call.',
  no_answer: 'No answer.',
  ended: 'The call ended.',
  connection_failed: 'Couldn’t connect the call. Check both connections and try again.',
  mic_denied: 'Microphone access is blocked. Allow it in your browser settings, then try again.',
  no_mic: 'No microphone was found.',
  mic_unsupported: 'This browser can’t do voice chat. Try the latest Chrome or Safari.',
  mic_error: 'Couldn’t start the microphone. Try again.',
  not_ready: 'Voice is still getting ready. Try again in a moment.',
}

const isProblem = (code) => code === 'connection_failed' || code.startsWith('mic_') || code === 'no_mic'

const iconButton =
  'grid min-h-10 min-w-10 place-items-center rounded-lg border border-white/10 transition-colors hover:bg-elevated'

// mode: 'full' (everything), 'button' (only the small mic icon while idle),
// 'active' (only the call bars and notices, shown while a call is happening)
export default function VoiceBar({ voice, allowed, compact = false, mode = 'full' }) {
  const { phase, error, ready, muted, remoteMuted, audioBlocked } = voice
  const idle = phase === 'idle'

  if (!allowed) {
    return compact || mode !== 'full' ? null : (
      <p className="text-xs text-muted">Voice chat isn’t available for this game.</p>
    )
  }

  if (mode === 'button') {
    if (!idle) return null
    return (
      <button
        type="button"
        onClick={voice.start}
        disabled={!ready}
        aria-label="Start voice chat"
        title={ready ? 'Start voice chat' : 'Voice is getting ready…'}
        className={`${iconButton} text-muted hover:text-ink disabled:opacity-40`}
      >
        <MicIcon size={18} />
      </button>
    )
  }

  const note =
    error && MESSAGES[error] ? (
      <p role="alert" className={`mt-1.5 text-xs ${isProblem(error) ? 'text-highlight' : 'text-muted'}`}>
        {MESSAGES[error]}
      </p>
    ) : null

  if (phase === 'ringing') {
    return (
      <div role="alert" className="flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 p-2.5">
        <MicIcon size={18} className="shrink-0 text-accent" />
        <p className="mr-auto text-sm font-semibold">Opponent is calling</p>
        <Button className="min-h-10 px-4 text-sm" onClick={voice.accept}>Accept</Button>
        <Button variant="ghost" className="min-h-10 px-4 text-sm" onClick={voice.decline}>Decline</Button>
      </div>
    )
  }

  if (phase === 'calling' || phase === 'connecting') {
    return (
      <div role="status" className="flex items-center gap-2 rounded-xl border border-white/10 bg-surface p-2.5">
        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent" />
        <p className="mr-auto text-sm font-semibold">{phase === 'calling' ? 'Calling…' : 'Connecting…'}</p>
        <Button variant="ghost" className="min-h-10 px-4 text-sm" onClick={voice.hangup}>
          {phase === 'calling' ? 'Cancel' : 'Hang up'}
        </Button>
      </div>
    )
  }

  if (phase === 'connected') {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 p-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-success" />
          <p className="mr-auto min-w-0 truncate text-sm font-semibold">
            Voice connected
            {remoteMuted && <span className="font-normal text-muted"> · opponent muted</span>}
          </p>
          <button
            type="button"
            aria-pressed={muted}
            aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
            onClick={voice.toggleMute}
            className={`${iconButton} ${muted ? 'bg-elevated text-highlight' : 'text-ink'}`}
          >
            {muted ? <MicOffIcon size={20} /> : <MicIcon size={20} />}
          </button>
          <button
            type="button"
            aria-label="Hang up"
            onClick={voice.hangup}
            className="grid min-h-10 min-w-10 place-items-center rounded-lg bg-highlight text-bg transition hover:brightness-110"
          >
            <PhoneOffIcon size={20} />
          </button>
        </div>
        {audioBlocked && (
          <Button className="w-full" onClick={voice.resumeAudio}>Tap to enable sound</Button>
        )}
      </div>
    )
  }

  // idle
  if (mode === 'active') return note

  return (
    <div>
      <button
        type="button"
        onClick={voice.start}
        disabled={!ready}
        className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/10 text-sm font-semibold text-muted transition-colors hover:bg-elevated hover:text-ink disabled:opacity-50"
      >
        <MicIcon size={18} />
        Start voice chat
      </button>
      {note}
    </div>
  )
}
