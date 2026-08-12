export function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft/70">{hint}</span>}
    </label>
  )
}

const base = 'w-full rounded-lg border border-cream-dark bg-cream/40 px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/50 focus:border-majorelle-500 focus:outline-none focus:ring-2 focus:ring-majorelle-100 transition-colors'

export function Input(props) {
  return <input className={base} {...props} />
}

export function Select({ children, ...props }) {
  return (
    <select className={`${base} bg-white`} {...props}>
      {children}
    </select>
  )
}

export function Textarea(props) {
  return <textarea className={`${base} resize-none`} rows={4} {...props} />
}
