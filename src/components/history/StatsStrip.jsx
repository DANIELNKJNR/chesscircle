const items = [
  { key: 'total', label: 'Games' },
  { key: 'white', label: 'White wins' },
  { key: 'black', label: 'Black wins' },
  { key: 'draw', label: 'Draws' },
]

export default function StatsStrip({ stats }) {
  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map(({ key, label }) => (
          <div key={key} className="rounded-xl border border-white/10 bg-surface p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-display text-2xl font-bold">{stats[key]}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted">
        Pass-and-play games are counted by colour, since you play both sides. Personal win/loss records arrive with online play.
      </p>
    </div>
  )
}