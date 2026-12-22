import { Outlet, useLocation } from 'react-router-dom'
import { MotionConfig, motion } from 'motion/react'
import Sidebar from '../components/navigation/Sidebar'
import BottomNav from '../components/navigation/BottomNav'
import ActiveGameBanner from '../components/navigation/ActiveGameBanner'
import Logo from '../components/brand/Logo'

// Game screens that must fit the viewport exactly, with no page scrolling.
const FIXED_VIEWPORT_PREFIXES = ['/play/local', '/game/']

export default function AppLayout() {
  const { pathname } = useLocation()
  const fixed = FIXED_VIEWPORT_PREFIXES.some((prefix) => pathname.startsWith(prefix))

  return (
    <MotionConfig reducedMotion="user">
      <Sidebar />

      <header className="sticky top-0 z-10 flex h-14 items-center border-b border-white/10 bg-bg/90 px-5 backdrop-blur md:hidden">
        <Logo size={24} />
      </header>

      <main className={`md:pl-20 lg:pl-60 ${fixed ? 'h-[calc(100dvh-3.5rem)] overflow-hidden md:h-dvh' : ''}`}>
        {!fixed && <ActiveGameBanner />}
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={
            fixed
              ? 'mx-auto h-full w-full max-w-6xl px-3 pb-[calc(3.5rem+env(safe-area-inset-bottom)+0.5rem)] pt-2 md:px-6 md:pb-5 md:pt-4'
              : 'mx-auto w-full max-w-5xl px-5 py-6 pb-28 md:pb-10'
          }
        >
          <Outlet />
        </motion.div>
      </main>

      <BottomNav />
    </MotionConfig>
  )
}