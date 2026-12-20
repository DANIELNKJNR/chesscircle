import { NavLink } from 'react-router-dom'
import { motion } from 'motion/react'
import Logo from '../brand/Logo'
import { navItems } from './navItems'
import { LogoutIcon } from '../ui/icons'
import { signOut } from '../../services/authService'

const itemBase =
  'relative flex min-h-11 items-center justify-center gap-3 rounded-lg px-3 font-medium transition-colors lg:justify-start'

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-20 flex-col border-r border-white/10 bg-surface p-3 md:flex lg:w-60">
      <div className="flex h-12 items-center justify-center lg:justify-start lg:px-3">
        <div className="lg:hidden"><Logo showWordmark={false} /></div>
        <div className="hidden lg:block"><Logo /></div>
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            aria-label={label}
            className={({ isActive }) =>
              `${itemBase} ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-elevated"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
                <Icon className="relative" />
                <span className="relative hidden lg:inline">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={signOut}
        title="Sign out"
        aria-label="Sign out"
        className={`${itemBase} text-muted hover:text-ink`}
      >
        <LogoutIcon />
        <span className="hidden lg:inline">Sign out</span>
      </button>
    </aside>
  )
}