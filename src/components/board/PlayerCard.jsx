import Avatar from '../ui/Avatar'

const GLYPHS = { q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' }

// tone: 'light' for captured white pieces, 'dark' for captured black pieces.
export default function PlayerCard({ profile, rating, isYou, online, captured, tone, lead, active, children }) {
  return (
    <div className={`flex h-12 items-center gap-3 px-1 md:h-14 ${active ? '' : 'opacity-90'}`}>
      <div className="relative shrink-0">
        <Avatar profile={profile} size="sm" />
        {online !== null && (
          <span
            title={online ? 'Connected' : 'Disconnected'}
            className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-bg ${
              online ? 'bg-success' : 'bg-muted'
            }`}
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold leading-tight md:text-base">
          {profile?.display_name ?? 'Player'}
          {isYou && <span className="font-normal text-muted"> (you)</span>}
          <span className="ml-2 font-normal text-muted">{rating ?? 'Unrated'}</span>
        </p>
        <p className="flex h-4 items-center text-xs leading-none">
          <span className={`tracking-[-0.12em] ${tone === 'light' ? 'text-ink' : 'text-muted'}`}>
            {captured.map((t, i) => (
              <span key={i}>{`${GLYPHS[t]}\uFE0E`}</span>
            ))}
          </span>
          {lead > 0 && <span className="ml-1.5 font-semibold text-muted">+{lead}</span>}
        </p>
      </div>

      {children}
    </div>
  )
}