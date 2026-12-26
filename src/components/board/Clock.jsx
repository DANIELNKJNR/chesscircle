import { useEffect, useState } from 'react'

function format(ms) {
  if (ms < 10000) return `0:${(ms / 1000).toFixed(1).padStart(4, '0')}` // tenths under 10 seconds
  const total = Math.ceil(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

// baseMs is the time left as of `since` (a server timestamp in ms).
// While running, the display counts down against the server's clock, corrected by offsetMs.
// onLowTime(secondsLeft) is called once per second during the last 10 seconds.
export default function Clock({ baseMs, since, running, offsetMs, forceZero = false, onFlag, onLowTime }) {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [running])

  const serverNow = now + offsetMs
  const safeSince = Number.isFinite(since) ? since : serverNow
  const elapsed = running ? Math.max(0, serverNow - safeSince) : 0
  const remaining = forceZero ? 0 : Math.max(0, (baseMs ?? 0) - elapsed)

  const expired = running && remaining <= 0
  const isLow = running && remaining > 0 && remaining < 10000
  const secondsLeft = Math.ceil(remaining / 1000)

  useEffect(() => {
    if (expired) onFlag?.()
  }, [expired, onFlag])

  useEffect(() => {
    if (isLow) onLowTime?.(secondsLeft)
  }, [isLow, secondsLeft, onLowTime])

  let style = 'bg-elevated text-muted'
  if (running) style = isLow ? 'bg-highlight text-bg' : 'bg-ink text-bg'
  else if (remaining === 0) style = 'bg-elevated text-highlight'

  return (
    <div
      role="timer"
      className={`min-w-[5.5rem] rounded-md px-3 py-1.5 text-center font-display text-xl font-bold tabular-nums transition-colors md:text-2xl ${style}`}
    >
      {format(remaining)}
    </div>
  )
}