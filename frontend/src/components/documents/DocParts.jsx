// Boîte à hauteur libre (min-height, pas de height fixe) : elle grandit avec son
// contenu (avis du chef, décision RH...) sans jamais déborder du cadre lors de l'impression.
export function AdaptiveBox({ title, minHeight = 90, children }) {
  return (
    <div dir="rtl" className="rounded-xl border border-ink/70 p-3 text-right" style={{ minHeight }}>
      {title && <p className="mb-2 text-sm font-semibold text-ink">{title}</p>}
      <div className="text-sm text-ink-soft">{children}</div>
    </div>
  )
}

// Ligne "label : valeur" qui s'enroule automatiquement si la valeur est longue.
export function InfoRow({ label, value }) {
  return (
    <div dir="rtl" className="flex flex-wrap items-baseline gap-2 border-b border-dotted border-ink/40 py-1.5 text-sm">
      <span className="font-semibold text-ink">{label} :</span>
      <span className="min-w-[3rem] flex-1 break-words text-ink-soft">{value || '..........'}</span>
    </div>
  )
}
