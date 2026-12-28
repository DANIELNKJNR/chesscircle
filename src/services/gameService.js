import { supabase } from '../lib/supabase'

const LIST_COLUMNS =
  'id, result, termination, mode, pgn, final_fen, finished_at, white_id, black_id, rated, time_control, white_rating_change, black_rating_change'

// RLS only allows this insert for the logged-in user as white, with no black player, in 'local' mode.
// Returns the new game's id so the UI can link to the replay.
export async function saveLocalGame({ userId, result, termination, pgn, finalFen }) {
  const { data, error } = await supabase
    .from('games')
    .insert({
      white_id: userId,
      black_id: null,
      mode: 'local',
      result,
      termination,
      pgn,
      final_fen: finalFen,
    })
    .select('id')
    .single()
  if (error) throw error
  return data.id
}

// Finished games only, newest first. Fetches limit+1 rows so we know whether another page exists.
export async function getMyGames({ limit = 20, offset = 0 } = {}) {
  const { data, error } = await supabase
    .from('games')
    .select(LIST_COLUMNS)
    .eq('status', 'finished')
    .order('finished_at', { ascending: false })
    .range(offset, offset + limit)
  if (error) throw error
  return { games: data.slice(0, limit), hasMore: data.length > limit }
}

export async function getGameById(id) {
  const { data, error } = await supabase.from('games').select('*').eq('id', id).maybeSingle()
  if (error) {
    if (error.code === '22P02') return null // malformed id in the URL
    throw error
  }
  return data
}

// Online record and pass-and-play count, calculated in the database (nothing is downloaded).
export async function getMyStats() {
  const { data, error } = await supabase.rpc('my_game_stats')
  if (error) throw error
  return data
}

// The other player's id for each online game in a list.
export function opponentIds(games, myId) {
  const ids = games
    .filter((g) => g.mode === 'online')
    .map((g) => (g.white_id === myId ? g.black_id : g.white_id))
    .filter(Boolean)
  return [...new Set(ids)]
}
