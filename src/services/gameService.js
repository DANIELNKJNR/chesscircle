import { supabase } from '../lib/supabase'

const LIST_COLUMNS = 'id, result, termination, mode, pgn, final_fen, finished_at'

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

async function countGames(result) {
  let query = supabase
    .from('games')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'finished')
  if (result) query = query.eq('result', result)
  const { count, error } = await query
  if (error) throw error
  return count ?? 0
}

// Counts only (no rows downloaded), so it stays cheap as history grows.
export async function getGameStats() {
  const [total, white, black, draw] = await Promise.all([
    countGames(),
    countGames('white'),
    countGames('black'),
    countGames('draw'),
  ])
  return { total, white, black, draw }
}