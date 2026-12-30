import { useEffect, useRef, useState } from 'react'
import { friendlyError } from '../../services/onlineGameService'

const QUICK = ['Good luck!', 'Nice move!', 'Good game', 'Thanks', 'Oops', 'Rematch?']

function timeOf(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

export default function ChatPanel({
  messages,
  myId,
  status,
  onSend,
  muted,
  onToggleMuted,
  autoFocus = false,
  className = '',
}) {
  const listRef = useRef(null)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  // Keep the newest message in view (scrolls only this list, never the page).
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length])

  async function send(body, fromInput) {
    const clean = body.trim()
    if (!clean || sending) return
    setSending(true)
    setError('')
    try {
      await onSend(clean)
      if (fromInput) setText('')
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      <div className="mb-2 flex justify-end">
        <button type="button" onClick={onToggleMuted} className="text-xs text-muted underline hover:text-ink">
          {muted ? 'Show opponent’s messages' : 'Hide opponent’s messages'}
        </button>
      </div>

      <div
        ref={listRef}
        aria-live="polite"
        className="min-h-0 flex-1 space-y-1.5 overflow-y-auto rounded-lg border border-white/10 bg-black/20 p-2.5"
      >
        {status === 'error' && (
          <p role="alert" className="p-2 text-sm text-highlight">Couldn’t load the chat. Check your connection.</p>
        )}
        {status !== 'error' && messages.length === 0 && (
          <p className="p-2 text-sm text-muted">
            {muted ? 'Your opponent’s messages are hidden.' : 'No messages yet. Say hello!'}
          </p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === myId
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-1.5 text-sm ${
                  mine ? 'rounded-br-sm bg-accent/25' : 'rounded-bl-sm bg-white/[0.07]'
                }`}
              >
                <p className="break-words">{m.body}</p>
                <p className="mt-0.5 text-[10px] text-muted">{timeOf(m.created_at)}</p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            disabled={sending}
            onClick={() => send(q, false)}
            className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-white/10 hover:text-ink disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-1 text-xs text-highlight">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(text, true)
        }}
        className="mt-1 flex gap-2"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
          autoComplete="off"
          enterKeyHint="send"
          autoFocus={autoFocus}
          placeholder="Message your opponent"
          aria-label="Message"
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-white/10 bg-elevated px-3.5 text-sm outline-none transition placeholder:text-muted/60 focus:border-accent"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="min-h-11 shrink-0 rounded-lg bg-flame px-4 font-semibold text-bg transition hover:brightness-110 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  )
}
