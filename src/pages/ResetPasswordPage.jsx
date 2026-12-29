import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser, selectInitializing } from '../features/auth/authSlice'
import AuthLayout from '../layouts/AuthLayout'
import TextField from '../components/ui/TextField'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import { updatePassword } from '../services/authService'

export default function ResetPasswordPage() {
  const user = useSelector(selectUser)
  const initializing = useSelector(selectInitializing)
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password.length < 8) {
      setError('Use at least 8 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('The two passwords don’t match.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await updatePassword(form.password)
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Supabase turns the link's token into a session while the app starts up.
  if (initializing) return <Spinner fullscreen />

  // No session means the link was invalid, expired, or already used.
  if (!user) {
    return (
      <AuthLayout
        title="Link expired"
        subtitle="This reset link is invalid or has expired."
        footer={<Link to="/forgot-password" className="text-accent hover:underline">Request a new link</Link>}
      />
    )
  }

  if (done) {
    return (
      <AuthLayout title="Password updated" subtitle="Your password has been changed. You’re signed in.">
        <Link
          to="/"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-flame shadow-[0_10px_28px_-10px_rgba(255,122,47,0.75)] px-5 font-semibold text-bg transition hover:brightness-110"
        >
          Continue to ChessCircle
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Pick something you haven’t used elsewhere.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          id="password"
          name="password"
          type="password"
          label="New password"
          autoComplete="new-password"
          value={form.password}
          onChange={update}
        />
        <TextField
          id="confirm"
          name="confirm"
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update}
        />
        {error && <p role="alert" className="text-sm text-highlight">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">Update password</Button>
      </form>
    </AuthLayout>
  )
}