import { motion } from 'motion/react'

const variants = {
  primary: 'bg-accent text-bg hover:brightness-110',
  ghost: 'bg-transparent text-ink border border-white/10 hover:bg-elevated',
}

export default function Button({
  variant = 'primary',
  loading = false,
  disabled = false,
  children,
  className = '',
  ...props
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      disabled={loading || disabled}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg px-5 font-semibold transition disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Please wait…' : children}
    </motion.button>
  )
}