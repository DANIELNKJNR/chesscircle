import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import TextField from '../components/ui/TextField'
import Button from '../components/ui/Button'
import { signIn } from '../services/authService'

export default function LoginPage() {
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(form) // AuthProvider picks up the new session and the route redirects automatically
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue your games."
      footer={
        <>
          New here?{' '}
          <Link to="/register" state={location.state} className="text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField id="email" name="email" type="email" label="Email" autoComplete="email" required value={form.email} onChange={update} />
        <TextField id="password" name="password" type="password" label="Password" autoComplete="current-password" required value={form.password} onChange={update} />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm text-accent hover:underline">Forgot password?</Link>
        </div>
        {error && <p role="alert" className="text-sm text-highlight">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">Sign in</Button>
      </form>
    </AuthLayout>
  )
}