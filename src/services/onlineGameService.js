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