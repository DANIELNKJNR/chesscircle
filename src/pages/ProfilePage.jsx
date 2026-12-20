import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { selectProfile, setProfile } from '../features/auth/authSlice'
import { getProfileByUsername } from '../services/profileService'
import { signOut } from '../services/authService'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import EditProfileForm from '../components/profile/EditProfileForm'
import AvatarUploader from '../components/profile/AvatarUploader'

export default function ProfilePage() {
  const { username } = useParams() // undefined on /profile (your own page)
  const dispatch = useDispatch()
  const me = useSelector(selectProfile)

  const [result, setResult] = useState({ username: null, profile: null, failed: false })
  const [editingId, setEditingId] = useState(null) // id of the profile being edited, or null

  useEffect(() => {
    if (!username) return
    let cancelled = false
    getProfileByUsername(username)
      .then((p) => !cancelled && setResult({ username, profile: p, failed: false }))
      .catch(() => !cancelled && setResult({ username, profile: null, failed: true }))
    return () => {
      cancelled = true
    }
  }, [username])

  // Loading is derived: the stored result only counts if it belongs to the current URL.
  const settled = result.username === username
  const status = !settled ? 'loading' : result.failed ? 'error' : result.profile ? 'ready' : 'notfound'

  const profile = username ? result.profile : me
  const loading = username ? status === 'loading' : !me
  const isOwn = !!me && profile?.id === me.id
  const editing = !!profile && editingId === profile.id // navigating to another profile ends editing automatically

  function applyUpdate(updated) {
    if (isOwn) dispatch(setProfile(updated))
    if (username) setResult((r) => ({ ...r, profile: updated }))
  }

  function handleSaved(updated) {
    applyUpdate(updated)
    setEditingId(null)
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-5">
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
        <Skeleton className="h-20 w-full" />
      </div>
    )
  }

  if (username && status === 'notfound') {
    return <EmptyState title="Player not found" message={`Nobody is registered as @${username}.`} />
  }
  if (username && status === 'error') {
    return <EmptyState title="Couldn’t load profile" message="Check your connection and try again." />
  }

  const memberSince = new Date(profile.created_at).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="max-w-2xl space-y-8">
      <div className="flex items-center gap-4">
        <Avatar profile={profile} size="lg" />
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-bold">{profile.display_name}</h1>
          <p className="text-muted">@{profile.username}</p>
        </div>
      </div>

      {isOwn && <AvatarUploader profile={profile} onUpdated={applyUpdate} />}

      <dl className="flex gap-10">
        <div>
          <dt className="text-sm text-muted">Rating</dt>
          <dd className="font-display text-2xl font-bold">{profile.rating}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Member since</dt>
          <dd className="font-display text-2xl font-bold">{memberSince}</dd>
        </div>
      </dl>

      {editing ? (
        <EditProfileForm profile={profile} onSaved={handleSaved} onCancel={() => setEditingId(null)} />
      ) : (
        <>
          <p className={profile.bio ? 'whitespace-pre-wrap' : 'text-muted'}>
            {profile.bio || (isOwn ? 'You haven’t written a bio yet.' : 'No bio yet.')}
          </p>
          {isOwn && (
            <div className="flex gap-3">
              <Button onClick={() => setEditingId(profile.id)}>Edit profile</Button>
              <Button variant="ghost" onClick={signOut}>Sign out</Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}