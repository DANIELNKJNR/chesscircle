import { motion } from 'motion/react'

const variants = {
  primary:
    'bg-flame text-bg shadow-[0_10px_28px_-10px_rgba(255,122,47,0.75)] hover:brightness-110 disabled:shadow-none',
  ghost: 'border border-white/10 bg-white/[0.04] text-ink hover:bg-white/10',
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
