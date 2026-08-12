const variants = {
  primary: 'bg-majorelle-500 text-white hover:bg-majorelle-600',
  gold: 'bg-gold-400 text-ink hover:bg-gold-500',
  outline: 'border border-majorelle-500 text-majorelle-500 hover:bg-majorelle-50',
  ghost: 'text-ink-soft hover:bg-cream-dark',
  danger: 'bg-crimson-500 text-white hover:opacity-90',
  success: 'bg-emerald-500 text-white hover:bg-emerald-600',
}

export default function Button({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
