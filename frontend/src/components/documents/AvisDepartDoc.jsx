import OfficialHeader from './OfficialHeader'
import { AdaptiveBox, InfoRow } from './DocParts'

export default function AvisDepartDoc({ champs }) {
  const c = champs

  return (
    <div className="space-y-5">
      <OfficialHeader titre="إشعار بذهاب في رخصة" mslaha={c.mslaha} extraLine />

      <div dir="rtl" className="space-y-1 rounded-xl border border-ink/70 p-4">
        <InfoRow label="أنا الموقع (ة) أسفله" value={c.nom} />
        <InfoRow label="الدرجة الإدارية" value={c.gradeAdministratif} />

        <p className="py-2 text-sm font-semibold text-ink">
          أرغب في التمتع برخصتي الإدارية - {c.typeConge || '..........'}
        </p>

        <InfoRow label="ابتداء من" value={c.dateDebut} />
        <InfoRow label="ولدة (المدة)" value={c.dureeJours || ''} />
        <InfoRow label="تاريخ الرجوع" value={c.dateRetour} />

        <p className="pt-3 text-sm font-semibold text-ink" dir="rtl">الإمضاء :</p>
      </div>

      <AdaptiveBox title="رأي الرئيس المباشر" minHeight={90} />
      <AdaptiveBox title="قرار السيد رئيس مجلس العمالة" minHeight={90}>
        <p dir="rtl" className="mt-6 text-xs">وجدة في : ..........................</p>
      </AdaptiveBox>
    </div>
  )
}
