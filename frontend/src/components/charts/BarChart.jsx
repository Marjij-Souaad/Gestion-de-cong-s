// Bar chart horizontal léger, sans dépendance externe
export default function BarChart({ data, color = 'var(--color-majorelle-500)' }) {
  const max = Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="space-y-4">
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-ink">{d.label}</span>
            <span className="text-ink-soft">{d.value}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-dark">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${(d.value / max) * 100}%`, backgroundColor: color }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
