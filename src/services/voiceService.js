import { supabase } from '../lib/supabase'

const FALLBACK = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478'] }], relay: false }

// Relay credentials from our server. If anything goes wrong, fall back to the free public
// helper, so voice still works on most networks even without the relay.
export async function fetchIceServers(gameId) {
  try {
    const { data, error } = await supabase.functions.invoke('turn-credentials', { body: { gameId } })
    if (error || !Array.isArray(data?.iceServers)) return FALLBACK
    return { iceServers: data.iceServers, relay: !!data.relay }
  } catch {
    return FALLBACK
  }
}

// A private channel: only the two players of the game can join it (the database enforces this).
export async function openSignalChannel({ gameId, onSignal, onStatus }) {
  const { data } = await supabase.auth.getSession()
  await supabase.realtime.setAuth(data.session?.access_token)

  const channel = supabase.channel(`voice:${gameId}`, {
    config: { private: true, broadcast: { self: false } },
  })
  channel
    .on('broadcast', { event: 'signal' }, ({ payload }) => onSignal(payload))
    .subscribe((status) => onStatus(status))

  return {
    send: (payload) => channel.send({ type: 'broadcast', event: 'signal', payload }),
    close: () => supabase.removeChannel(channel),
  }
}
