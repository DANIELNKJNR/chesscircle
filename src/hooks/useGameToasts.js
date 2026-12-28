import { useEffect, useRef } from 'react'
import { useToast } from '../components/ui/toastContext'

// Tells you when your opponent drops off or comes back.
export function useGameToasts({ opponentId, onlineIds, presenceReady, active }) {
  const { show } = useToast()
  const wasOnline = useRef(null)
  const online = presenceReady && opponentId ? onlineIds.includes(opponentId) : null

  useEffect(() => {
    if (!active || online === null) return
    const prev = wasOnline.current
    wasOnline.current = online
    if (prev === null) return // first reading: say nothing
    if (prev && !online) show('Opponent disconnected', { kind: 'warn' })
    if (!prev && online) show('Opponent is back', { kind: 'success' })
  }, [online, active, show])
}
