import OfficialHeader from './OfficialHeader'
import { AdaptiveBox, InfoRow } from './DocParts'

export default function AvisRetourDoc({ champs }) {
  const c = champs

  return (
    <div className="space-y-5">
      <OfficialHeader titre="إشعار برجوع من رخصة" mslaha={c.mslaha} />

      <div dir="rtl" className="space-y-1 rounded-xl border border-ink/70 p-4">
        <InfoRow label="إن السيد (ة)" value={c.nom} />
        <InfoRow label="الدرجة الإدارية" value={c.gradeAdministratif} />

        <p className="py-2 text-sm leading-loose text-ink">
          قد رجع (ت) من رخصته (ها) يوم{' '}
          <span className="font-semibold">{c.dateRetourEffectif || '..........'}</span> بعد استفادته
          (ها) من رخصته (ها) من{' '}
          <span className="font-semibold">{c.dateDebutConge || '..........'}</span> إلى{' '}
          <span className="font-semibold">{c.dateFinConge || '..........'}</span>.
        </p>

        <InfoRow label="بناء على" value={c.refDecision} />
        <InfoRow label="بتاريخ" value={c.dateRefDecision} />
        <InfoRow label="عدد الأيام المتبقية هي" value={c.joursRestants || ''} />

        <p className="pt-3 text-sm font-semibold text-ink">الإمضاء :</p>
      </div>

      <AdaptiveBox title="يشهد بصحته الرئيس المباشر (التاريخ والتوقيع)" minHeight={160} />
    </div>
  )
}
