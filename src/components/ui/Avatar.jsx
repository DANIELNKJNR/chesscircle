const sizes = {
  sm: 'h-9 w-9 text-sm',
  md: 'h-12 w-12 text-base',
  lg: 'h-20 w-20 text-3xl',
}

// Brand-friendly gradients. The same player always gets the same one.
const PALETTE = [
  ['#8973FF', '#5B47D6'],
  ['#55C98A', '#2F8F5B'],
  ['#F28B55', '#C2602B'],
  ['#68796D', '#46564A'],
  ['#A58BFF', '#6F4FE0'],
]

function hash(text) {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

export default function Avatar({ profile, size = 'md' }) {
  if (profile?.avatar_url) {
    return <img src={profile.avatar_url} alt="" className={`shrink-0 rounded-full object-cover ${sizes[size]}`} />
  }
  const seed = profile?.username || profile?.id || '?'
  const [from, to] = PALETTE[hash(seed) % PALETTE.length]
  const letter = (profile?.display_name || profile?.username || '?').charAt(0).toUpperCase()
  return (
    <div
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-display font-bold text-white ${sizes[size]}`}
      style={{ backgroundImage: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      {letter}
    </div>
  )
}
