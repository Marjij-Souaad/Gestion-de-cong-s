import { AdaptiveBox, InfoRow } from './DocParts'

export default function DemandeAnnuelleDoc({ champs }) {
  const c = champs

  return (
    <div className="space-y-3" dir="rtl">
      <div className="flex items-start justify-between text-xs leading-relaxed text-ink-soft">
        <div className="space-y-0.5">
          <InfoRow label="الاسم" value={c.nom} />
          <InfoRow label="الدرجة الإدارية" value={c.gradeAdministratif} />
          <InfoRow label="رقم ب.ت.و" value={c.ppr} />
          <InfoRow label="التعيين" value={c.dateTitularisation} />
        </div>
        <div className="text-left">
          <InfoRow label="وحدة في" value={c.unite} />
        </div>
      </div>

      <div className="text-center">
        <p className="font-display text-base text-ink">إلـــى</p>
        <p className="mt-1 font-semibold text-ink">السيد رئيس مجلس عمالة وجدة أنجاد</p>
        <p className="text-sm text-ink-soft">تحت إشراف السلم الإداري</p>
      </div>

      <p className="text-sm">
        <span className="font-semibold text-ink">الموضوع :</span>{' '}
        <span className="underline decoration-dotted">طلب الرخصة السنوية.</span>
      </p>

      <p className="text-sm leading-relaxed text-ink">سلام تام بوجود مولانا الإمام،</p>

      <p className="text-sm leading-relaxed text-ink">
        وبعد، يشرفني أن أطلب من سيادتكم الترخيص لي للاستفادة من إجازتي السنوية الإدارية برسم سنة{' '}
        <span className="font-semibold">{c.annee || '..........'}</span> لمدة{' '}
        <span className="font-semibold">{c.dureeJours || '....'}</span> ابتداء من{' '}
        <span className="font-semibold">{c.dateDebut || '..........................'}</span>.
      </p>

      <p className="text-sm leading-relaxed text-ink">
        وفي انتظار ردكم، تقبلوا سيدي الرئيس فائق التقدير والاحترام.
        <br />
        والسلام.
      </p>

      <p className="text-sm font-semibold text-ink">الإمضاء :</p>

      <div className="grid grid-cols-1 gap-2.5 pt-1">
        <AdaptiveBox title="رأي الرئيس المباشر" minHeight={60} />
        <AdaptiveBox title="قرار السيد رئيس مجلس عمالة وجدة أنجاد" minHeight={60} />
      </div>

      <p className="text-sm text-ink-soft">وحدة في : ..........................</p>

      <div className="rounded-xl border border-ink/60 bg-white p-2.5 text-xs text-ink">
        تنبيه : يجب تقديم هذا الطلب إلى مصلحة الموارد البشرية أسبوعاً على الأقل قبل تاريخ بدء الرخصة السنوية.
      </div>
    </div>
  )
}
