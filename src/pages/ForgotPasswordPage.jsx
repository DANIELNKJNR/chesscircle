import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import TextField from '../components/ui/TextField'
import Button from '../components/ui/Button'
import { requestPasswordReset } from '../services/authService'

function friendlyError(err) {
  if (err.status === 429 || /rate limit/i.test(err.message)) {
    return 'Too many requests. Please wait a few minutes and try again.'
  }
  return err.message
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await requestPasswordReset(email.trim())
      setSent(true)
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  const backLink = (
    <Link to="/login" className="text-accent hover:underline">Back to sign in</Link>
  )

  if (sent) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle={`If an account exists for ${email.trim()}, we’ve sent a link to reset your password.`}
        footer={backLink}
      >
        <div className="space-y-4">
          <p className="text-sm text-muted">
            The link expires after about an hour. If it doesn’t arrive, check your spam folder.
          </p>
          <Button variant="ghost" className="w-full" onClick={() => setSent(false)}>
            Use a different email
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we’ll send you a reset link."
      footer={backLink}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          id="email"
          type="email"
          label="Email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && <p role="alert" className="text-sm text-highlight">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">Send reset link</Button>
      </form>
    </AuthLayout>
  )
}