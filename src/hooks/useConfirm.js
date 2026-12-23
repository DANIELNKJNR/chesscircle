import { useCallback, useEffect, useState } from 'react'

// First press arms the action, a second press within 3 seconds confirms it.
export function useConfirm(onConfirm) {
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(t)
  }, [armed])

  const press = useCallback(() => {
    if (armed) {
      setArmed(false)
      onConfirm()
    } else {
      setArmed(true)
    }
  }, [armed, onConfirm])

  return [armed, press]
}