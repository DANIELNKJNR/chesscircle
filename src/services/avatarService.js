import { supabase } from '../lib/supabase'

const BUCKET = 'avatars'
const pathFor = (userId) => `${userId}/avatar.jpg`

// Overwrites the same file each time (no storage clutter). The ?v= suffix forces
// browsers and CDNs to fetch the new image instead of showing the cached old one.
export async function uploadAvatar(userId, blob) {
  const { error } = await supabase.storage.from(BUCKET).upload(pathFor(userId), blob, {
    upsert: true,
    contentType: 'image/jpeg',
    cacheControl: '3600',
  })
  if (error) throw error

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(pathFor(userId))
  return `${data.publicUrl}?v=${Date.now()}`
}

export async function removeAvatarFile(userId) {
  const { error } = await supabase.storage.from(BUCKET).remove([pathFor(userId)])
  if (error) throw error
}