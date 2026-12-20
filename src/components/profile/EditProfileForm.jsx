import { useState } from 'react'
import TextField from '../ui/TextField'
import Button from '../ui/Button'
import { updateProfile } from '../../services/profileService'

export default function EditProfileForm({ profile, onSaved, onCancel }) {
  const [displayName, setDisplayName] = useState(profile.display_name ?? '')
  const [bio, setBio] = useState(profile.bio ?? '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const name = displayName.trim()
    if (!name) {
      setError('Display name can’t be empty.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const updated = await updateProfile(profile.id, {
        display_name: name,
        bio: bio.trim() || null,
      })
      onSaved(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextField
        id="display_name"
        label="Display name"
        maxLength={30}
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
      />

      <div className="space-y-1.5">
        <label htmlFor="bio" className="text-sm font-medium text-muted">Bio</label>
        <textarea
          id="bio"
          rows={4}
          maxLength={280}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell people about your chess journey"
          className="w-full resize-none rounded-lg border border-white/10 bg-elevated px-3.5 py-3 text-ink outline-none transition placeholder:text-muted/60 focus:border-accent"
        />
        <p className="text-right text-xs text-muted">{bio.length}/280</p>
      </div>

      {error && <p role="alert" className="text-sm text-highlight">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" loading={loading}>Save</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  )
}