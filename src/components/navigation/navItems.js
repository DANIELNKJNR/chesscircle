import { HomeIcon, BoardIcon, HistoryIcon, UserIcon } from '../ui/icons'

// tone: the colour of each destination's icon
export const navItems = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true, tone: 'text-accent' },
  { to: '/play', label: 'Play', icon: BoardIcon, tone: 'text-flame' },
  { to: '/history', label: 'History', icon: HistoryIcon, tone: 'text-success' },
  { to: '/profile', label: 'Profile', icon: UserIcon, tone: 'text-ice' },
]
