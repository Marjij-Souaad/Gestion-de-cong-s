// En-tête administratif commun, fidèle aux documents scannés fournis.
// "extraLine" permet d'ajouter la ligne supplémentaire présente sur le gabarit
// "Avis de départ" (والشؤون القانونية والممتلكات والالتزامات).
export default function OfficialHeader({ titre, mslaha, extraLine }) {
  return (
    <div dir="rtl" className="text-right font-arabic">
      <div className="flex items-start justify-between">
        <div className="rounded-xl border-2 border-ink px-4 py-2.5 text-center">
          <p className="text-sm font-bold text-ink">{titre}</p>
        </div>
        <div className="text-xs leading-relaxed text-ink-soft">
          <p className="font-semibold text-ink">المملكة المغربية</p>
          <p>وزارة الداخلية</p>
          <p>ولاية جهة ....</p>
          <p>عمالة/إقليم ....</p>
          <p>مجلس عمالة/إقليم ....</p>
          <p>المديرية العامة للمصالح</p>
          {extraLine && <p>والشؤون القانونية والممتلكات والالتزامات</p>}
        </div>
      </div>

      {mslaha !== undefined && (
        <div className="mt-4 rounded-lg border border-ink/60 px-4 py-2 text-sm">
          مصلحة: <span className="font-medium">{mslaha || '..........................'}</span>
        </div>
      )}
    </div>
  )
}
