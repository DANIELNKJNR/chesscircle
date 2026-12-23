import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { selectInitializing } from '../../features/auth/authSlice'
import SplashScreen from './SplashScreen'

const FIRST_LOAD_MS = 1700 // long enough for the intro to play once

function isFirstLoad() {
  try {
    return !sessionStorage.getItem('cc_booted')
  } catch {
    return true
  }
}

// Shows the splash until sign-in state is known. On the first open of a browser
// session it also holds for the full animation; later reloads skip the wait.
export default function BootGate({ children }) {
  const initializing = useSelector(selectInitializing)
  const [first] = useState(isFirstLoad)
  const [minDone, setMinDone] = useState(!first)

  useEffect(() => {
    if (!first) return
    try {
      sessionStorage.setItem('cc_booted', '1')
    } catch {
      // private mode: the intro will simply play again next time
    }
    const t = setTimeout(() => setMinDone(true), FIRST_LOAD_MS)
    return () => clearTimeout(t)
  }, [first])

  const ready = !initializing && minDone

  return (
    <MotionConfig reducedMotion="user">
      {ready && children}
      <AnimatePresence>{!ready && <SplashScreen key="splash" />}</AnimatePresence>
    </MotionConfig>
  )
}