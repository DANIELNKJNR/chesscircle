export default function Spinner({ fullscreen = false }) {
  const ring = (
    <div
      role="status"
      aria-label="Loading"
      className="h-6 w-6 animate-spin rounded-full border-2 border-elevated border-t-accent"
    />
  )
  return fullscreen ? <div className="grid min-h-screen place-items-center">{ring}</div> : ring
}