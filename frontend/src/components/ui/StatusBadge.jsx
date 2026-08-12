import { statutLabel, statutBadgeStyle } from '@/utils/statut'

export default function StatusBadge({ status }) {
  // `status` peut être soit un statut brut du backend (EN_ATTENTE_CHEF, APPROUVEE...),
  // soit déjà un libellé français (rétro-compatibilité avec d'anciens composants).
  const label = statutLabel[status] || status
  const style = statutBadgeStyle[status] || 'bg-cream-dark text-ink-soft border-cream-dark'

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${style}`}>
      {label}
    </span>
  )
}
