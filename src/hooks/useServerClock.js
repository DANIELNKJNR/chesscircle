import { useEffect, useState } from 'react'
import { serverNow } from '../services/onlineGameService'
import { parseTs } from '../utils/time'

// How far this device's clock is from the server's, in milliseconds.
// Server time is roughly Date.now() + offset. Measured in the middle of a round trip.
export function useServerClock() {
  const [offsetMs, setOffsetMs] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function sync() {
      try {
        const t0 = Date.now()
        const iso = await serverNow()
        const t1 = Date.now()
        const serverMs = parseTs(iso)
        if (!cancelled && Number.isFinite(serverMs)) setOffsetMs(serverMs - (t0 + t1) / 2)
      } catch {
        // keep the previous offset
      }
    }

    sync()
    const id = setInterval(sync, 5 * 60 * 1000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  return offsetMs
}