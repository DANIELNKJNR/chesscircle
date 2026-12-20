import { HomeIcon, BoardIcon, HistoryIcon, UserIcon } from '../ui/icons'

export const navItems = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true },
  { to: '/play', label: 'Play', icon: BoardIcon },
  { to: '/history', label: 'History', icon: HistoryIcon },
  { to: '/profile', label: 'Profile', icon: UserIcon },
]