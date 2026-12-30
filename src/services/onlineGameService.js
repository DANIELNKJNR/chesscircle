import { supabase } from '../lib/supabase'

// Every server-side refusal arrives as a short code (see MESSAGES).
export class GameError extends Error {
  constructor(code) {
    super(code)
    this.name = 'GameError'
    this.code = code
  }
}

const MESSAGES = {
  not_authenticated: 'Please sign in again.',
  starting_level_required: 'Choose your starting level first.',
  invalid_level: 'Pick one of the starting levels.',
  starting_level_already_set: 'Your starting level is already set.',
  invalid_time_control: 'That time control isn’t available.',
  already_in_game: 'You already have a game in progress.',
  challenge_not_found: 'That challenge link doesn’t exist.',
  challenge_unavailable: 'This challenge was cancelled, expired, or already accepted.',
  cannot_accept_own_challenge: 'You can’t accept your own challenge.',
  creator_busy: 'That player is in another game right now.',
  opponent_busy: 'Your opponent is in another game right now.',
  creator_unrated: 'That player has no rating for this time control yet.',
  too_many_open_challenges: 'You already have 5 open challenges. Cancel one first.',
  game_not_found: 'That game couldn’t be found.',
  game_not_active: 'This game has already ended.',
  not_active: 'This game has already ended.',
  too_early: 'Draw offers open once both sides have moved.',
  no_draw_offer: 'There is no draw offer to answer.',
  rematch_unavailable: 'A rematch isn’t available for this game.',
  not_your_turn: 'It isn’t your turn.',
  illegal_move: 'That move isn’t legal.',
  stale: 'The board changed, so we’re syncing.',
  timeout: 'The clock ran out.',
  aborted: 'The game was aborted.',
  search_expired: 'Your search timed out. Try again.',
  bad_request: 'Something went wrong with that request.',
  invalid_message: 'Messages can be 1 to 300 characters.',
  too_fast: 'Slow down a little.',
  too_many: 'You’re sending a lot of messages. Wait a moment.',
  chat_closed: 'Chat for this game has closed.',
  chat_full: 'This chat has reached its message limit.',
  network_error: 'Connection problem. Check your internet and try again.',
}

export function friendlyError(err) {
  return MESSAGES[err?.code] ?? 'Something went wrong. Please try again.'
}

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw new GameError(error.message)
  return data
}

// ----- Ratings -----
export const setStartingLevel = (level) => rpc('set_starting_level', { p_level: level })

export async function getRatings(userId) {
  const { data, error } = await supabase
    .from('ratings')
    .select('category, rating, deviation, games_played')
    .eq('user_id', userId)
  if (error) throw new GameError(error.message)
  return data
}

// ----- Matchmaking -----
export const joinMatchmaking = ({ timeControl, rated }) =>
  rpc('join_matchmaking', { p_time_control: timeControl, p_rated: rated })
export const matchmakingStatus = () => rpc('matchmaking_status')
export const leaveMatchmaking = () => rpc('leave_matchmaking')

// ----- Friend challenges -----
export const createChallenge = ({ timeControl, rated, colorPref = 'random' }) =>
  rpc('create_challenge', { p_time_control: timeControl, p_rated: rated, p_color_pref: colorPref })
export const getChallenge = (code) => rpc('get_challenge', { p_code: code })
export const acceptChallenge = (code) => rpc('accept_challenge', { p_code: code })
export const cancelChallenge = (code) => rpc('cancel_challenge', { p_code: code })

// ----- In-game actions -----
export const resignGame = (gameId) => rpc('resign_game', { p_game_id: gameId })
export const offerDraw = (gameId) => rpc('offer_draw', { p_game_id: gameId })
export const respondDraw = (gameId, accept) =>
  rpc('respond_draw', { p_game_id: gameId, p_accept: accept })
export const offerRematch = (gameId) => rpc('offer_rematch', { p_game_id: gameId })
export const declineRematch = (gameId) => rpc('decline_rematch', { p_game_id: gameId })
export const claimTimeout = (gameId) => rpc('claim_timeout', { p_game_id: gameId })

// ----- Moves (goes through the Edge Function) -----
export async function makeMove({ gameId, from, to, promotion }) {
  const { data, error } = await supabase.functions.invoke('clever-worker', {
    body: { gameId, from, to, promotion },
  })
  if (error) {
    let code = 'network_error'
    if (error.context && typeof error.context.json === 'function') {
      code = 'server_error'
      try {
        const body = await error.context.json()
        code = body?.error ?? code
      } catch {
        // response had no readable body
      }
    }
    throw new GameError(code)
  }
  return data
}

// ----- Loading a game (first load and after reconnecting) -----
export async function getOnlineGame(gameId) {
  const [gameRes, movesRes] = await Promise.all([
    supabase.from('games').select('*').eq('id', gameId).maybeSingle(),
    supabase
      .from('moves')
      .select('ply, san, uci, fen_after, white_time_ms, black_time_ms')
      .eq('game_id', gameId)
      .order('ply', { ascending: true }),
  ])
  if (gameRes.error) throw new GameError(gameRes.error.message)
  if (movesRes.error) throw new GameError(movesRes.error.message)
  return { game: gameRes.data, moves: movesRes.data }
}

// ----- Lobby helpers -----
export async function getActiveGame(userId) {
  const { data, error } = await supabase
    .from('games')
    .select('id')
    .eq('mode', 'online')
    .eq('status', 'active')
    .or(`white_id.eq.${userId},black_id.eq.${userId}`)
    .limit(1)
  if (error) throw new GameError(error.message)
  return data[0] ?? null
}

export async function getMyOpenChallenges() {
  const { data, error } = await supabase
    .from('challenges')
    .select('code, time_control, rated, color_pref, expires_at')
    .eq('status', 'open')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
  if (error) throw new GameError(error.message)
  return data
}

export async function getPlayers(ids) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url')
    .in('id', ids)
  if (error) throw new GameError(error.message)
  return data
}

// ----- Live game helpers -----
export const serverNow = () => rpc('server_now')

export async function getPlayerRatings(ids, category) {
  const { data, error } = await supabase
    .from('ratings')
    .select('user_id, rating, deviation')
    .in('user_id', ids)
    .eq('category', category)
  if (error) throw new GameError(error.message)
  return data
}

// Live updates for one game: its row, new moves, and who is currently connected.
// Returns a function that stops listening.
export function subscribeToGame({ gameId, userId, onGame, onMove, onPresence, onStatus }) {
  const channel = supabase.channel(`game:${gameId}`, { config: { presence: { key: userId } } })

  channel
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'games', filter: `id=eq.${gameId}` },
      (payload) => onGame(payload.new),
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'moves', filter: `game_id=eq.${gameId}` },
      (payload) => onMove(payload.new),
    )
    .on('presence', { event: 'sync' }, () => onPresence(Object.keys(channel.presenceState())))
    .subscribe((status) => {
      onStatus(status)
      if (status === 'SUBSCRIBED') channel.track({ online_at: new Date().toISOString() })
    })

  return () => {
    supabase.removeChannel(channel)
  }
}

// ----- In-game chat -----
export async function getGameMessages(gameId) {
  const { data, error } = await supabase
    .from('game_messages')
    .select('id, sender_id, body, created_at')
    .eq('game_id', gameId)
    .order('id', { ascending: false })
    .limit(100)
  if (error) throw new GameError(error.message)
  return data.reverse()
}

export const sendGameMessage = (gameId, body) =>
  rpc('send_game_message', { p_game_id: gameId, p_body: body })

// New messages for one game. onReady fires on every (re)connection so callers can catch up.
export function subscribeToChat({ gameId, onMessage, onReady }) {
  const channel = supabase.channel(`chat:${gameId}`)
  channel
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'game_messages', filter: `game_id=eq.${gameId}` },
      (payload) => onMessage(payload.new),
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') onReady?.()
    })
  return () => {
    supabase.removeChannel(channel)
  }
}
