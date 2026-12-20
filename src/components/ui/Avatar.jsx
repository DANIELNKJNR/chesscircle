const sizes = {
  sm: 'h-9 w-9 text-sm',
  md: 'h-12 w-12 text-base',
  lg: 'h-20 w-20 text-3xl',
}

export default function Avatar({ profile, size = 'md' }) {
  if (profile?.avatar_url) {
    return <img src={profile.avatar_url} alt="" className={`rounded-full object-cover ${sizes[size]}`} />
  }
  const letter = (profile?.display_name || profile?.username || '?').charAt(0).toUpperCase()
  return (
    <div
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-elevated font-display font-bold text-accent ${sizes[size]}`}
    >
      {letter}
    </div>
  )
}