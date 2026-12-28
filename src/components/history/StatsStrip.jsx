const items = [
  { key: 'wins', label: 'Won', tone: 'text-success' },
  { key: 'draws', label: 'Drawn', tone: 'text-ink' },
  { key: 'losses', label: 'Lost', tone: 'text-highlight' },
  { key: 'local_total', label: 'Pass-and-play', tone: 'text-ink' },
]

export default function StatsStrip({ stats }) {
  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map(({ key, label, tone }) => (
          <div key={key} className="rounded-xl border border-white/10 bg-surface p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className={`font-display text-2xl font-bold ${tone}`}>{stats[key] ?? 0}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted">
        Won, drawn and lost count your online games. Pass-and-play games are counted separately.
      </p>
    </div>
  )
}
