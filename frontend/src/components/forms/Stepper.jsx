export default function Stepper({ steps, current }) {
  return (
    <div className="flex items-center gap-3">
      {steps.map((label, i) => {
        const n = i + 1
        const active = n === current
        const done = n < current
        return (
          <div key={label} className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                  done ? 'bg-emerald-500 text-white' : active ? 'bg-majorelle-500 text-white' : 'bg-cream-dark text-ink-soft'
                }`}
              >
                {n}
              </span>
              <span className={`text-sm ${active ? 'font-medium text-ink' : 'text-ink-soft'}`}>{label}</span>
            </div>
            {n < steps.length && <span className="h-px w-8 bg-cream-dark" />}
          </div>
        )
      })}
    </div>
  )
}
