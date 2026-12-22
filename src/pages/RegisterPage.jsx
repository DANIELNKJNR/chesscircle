import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import TextField from '../components/ui/TextField'
import Button from '../components/ui/Button'
import { signUp } from '../services/authService'
import { isUsernameAvailable } from '../services/profileService'

const USERNAME_RE = /^[a-z0-9_]{3,20}$/

export default function RegisterPage() {
  const location = useLocation()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  const update = (e) => {
    const value = e.target.name === 'username' ? e.target.value.toLowerCase() : e.target.value
    setForm({ ...form, [e.target.name]: value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    const next = {}
    if (!USERNAME_RE.test(form.username)) next.username = '3–20 characters: letters, numbers, underscores.'
    if (form.password.length < 8) next.password = 'At least 8 characters.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      if (!(await isUsernameAvailable(form.username))) {
        setErrors({ username: 'That username is taken.' })
        return
      }
      const data = await signUp(form)
      if (!data.session) setNeedsConfirmation(true) // email confirmation is enabled
    } catch (err) {
      setFormError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const signInLink = (
    <Link to="/login" state={location.state} className="text-accent hover:underline">Sign in</Link>
  )

  if (needsConfirmation) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle={`We sent a confirmation link to ${form.email}.`}
        footer={signInLink}
      />
    )
  }

  return (
    <AuthLayout
      title="Join ChessCircle"
      subtitle="Chess is better together."
      footer={<>Already have an account? {signInLink}</>}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <TextField id="username" name="username" label="Username" autoComplete="username" autoCapitalize="none" value={form.username} onChange={update} error={errors.username} />
        <TextField id="email" name="email" type="email" label="Email" autoComplete="email" required value={form.email} onChange={update} />
        <TextField id="password" name="password" type="password" label="Password" autoComplete="new-password" value={form.password} onChange={update} error={errors.password} />
        {formError && <p role="alert" className="text-sm text-highlight">{formError}</p>}
        <Button type="submit" loading={loading} className="w-full">Create account</Button>
      </form>
    </AuthLayout>
  )
}