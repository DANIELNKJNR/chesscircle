export default function TextField({ label, error, id, ...props }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-muted">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        className="min-h-11 w-full rounded-lg border border-white/10 bg-elevated px-3.5 text-ink outline-none transition placeholder:text-muted/60 focus:border-accent"
        {...props}
      />
      {error && <p className="text-sm text-highlight">{error}</p>}
    </div>
  )
}