export default function EmptyState({ title, message, children }) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 px-6 py-10 text-center">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-sm text-muted">{message}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  )
}