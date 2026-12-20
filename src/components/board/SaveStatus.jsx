import { Link } from 'react-router-dom'

export default function SaveStatus({ saveState, onRetry, compact = false }) {
  if (saveState === 'saving') {
    return <p className="shrink-0 text-sm text-muted">{compact ? 'Saving…' : 'Saving game…'}</p>
  }
  if (saveState === 'saved') {
    return (
      <p className="shrink-0 text-sm text-success">
        {compact ? (
          <Link to="/history" className="underline">Saved</Link>
        ) : (
          <>
            Saved to <Link to="/history" className="underline">your history</Link>.
          </>
        )}
      </p>
    )
  }
  if (saveState === 'error') {
    return (
      <p role="alert" className="shrink-0 text-sm text-highlight">
        {compact ? 'Not saved' : 'Couldn’t save this game.'}{' '}
        <button onClick={onRetry} className="font-semibold underline">Retry</button>
      </p>
    )
  }
  return null
}