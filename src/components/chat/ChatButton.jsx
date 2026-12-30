import { ChatIcon } from '../ui/icons'

export default function ChatButton({ unread = 0, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={unread > 0 ? `Chat, ${unread} new` : 'Chat'}
      title="Chat"
      className="relative grid min-h-10 min-w-10 place-items-center rounded-lg border border-white/10 text-muted transition-colors hover:bg-elevated hover:text-ink"
    >
      <ChatIcon size={18} />
      {unread > 0 && (
        <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-flame px-1 text-[10px] font-bold text-bg">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </button>
  )
}
