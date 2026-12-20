import { useRef, useState } from 'react'
import Button from '../ui/Button'
import { resizeToSquareJpeg } from '../../utils/imageUtils'
import { uploadAvatar, removeAvatarFile } from '../../services/avatarService'
import { updateProfile } from '../../services/profileService'

const MAX_INPUT_BYTES = 8 * 1024 * 1024

export default function AvatarUploader({ profile, onUpdated }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the same file be chosen again later
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > MAX_INPUT_BYTES) {
      setError('That image is too large. Choose one under 8MB.')
      return
    }

    setError('')
    setBusy(true)
    try {
      const blob = await resizeToSquareJpeg(file)
      const url = await uploadAvatar(profile.id, blob)
      const updated = await updateProfile(profile.id, { avatar_url: url })
      onUpdated(updated)
    } catch {
      setError('Couldn’t update your photo. Try a different image.')
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove() {
    setError('')
    setBusy(true)
    try {
      await removeAvatarFile(profile.id)
      const updated = await updateProfile(profile.id, { avatar_url: null })
      onUpdated(updated)
    } catch {
      setError('Couldn’t remove your photo. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      <div className="flex flex-wrap gap-2.5">
        <Button variant="ghost" loading={busy} onClick={() => inputRef.current?.click()}>
          {profile.avatar_url ? 'Change photo' : 'Add photo'}
        </Button>
        {profile.avatar_url && (
          <Button variant="ghost" disabled={busy} onClick={handleRemove}>
            Remove photo
          </Button>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-highlight">{error}</p>}
    </div>
  )
}