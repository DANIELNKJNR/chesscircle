function Svg({ size = 22, className = '', children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  )
}

export const HomeIcon = (p) => (
  <Svg {...p}><path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V11z" /></Svg>
)
export const BoardIcon = (p) => (
  <Svg {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 12h18M12 3v18" /></Svg>
)
export const HistoryIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>
)
export const UserIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></Svg>
)
export const LogoutIcon = (p) => (
  <Svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></Svg>
)
export const PlusIcon = (p) => (
  <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
)
export const UndoIcon = (p) => (
  <Svg {...p}><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></Svg>
)
export const FlipIcon = (p) => (
  <Svg {...p}><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4" /></Svg>
)
export const FlagIcon = (p) => (
  <Svg {...p}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></Svg>
)
export function DrawIcon({ size = 22, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`grid place-items-center font-display font-bold leading-none ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.95 }}
    >
      ½
    </span>
  )
}
export const SoundOnIcon = (p) => (
  <Svg {...p}><path d="M11 5L6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></Svg>
)
export const SoundOffIcon = (p) => (
  <Svg {...p}><path d="M11 5L6 9H3v6h3l5 4V5z" /><path d="M22 9l-6 6M16 9l6 6" /></Svg>
)
export const ChevronLeftIcon = (p) => (
  <Svg {...p}><path d="M15 18l-6-6 6-6" /></Svg>
)
export const ChevronRightIcon = (p) => (
  <Svg {...p}><path d="M9 18l6-6-6-6" /></Svg>
)
export const ChevronsLeftIcon = (p) => (
  <Svg {...p}><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" /></Svg>
)
export const ChevronsRightIcon = (p) => (
  <Svg {...p}><path d="M13 17l5-5-5-5M6 17l5-5-5-5" /></Svg>
)
