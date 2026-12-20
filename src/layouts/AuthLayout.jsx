import { Link } from 'react-router-dom'
import Logo from '../components/brand/Logo'

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="flex min-h-screen flex-col items-center px-5 py-10 sm:justify-center">
      <Link to="/" className="mb-8">
        <Logo />
      </Link>
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        <p className="mt-1.5 text-muted">{subtitle}</p>
        <div className="mt-7">{children}</div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
      </div>
    </main>
  )
}