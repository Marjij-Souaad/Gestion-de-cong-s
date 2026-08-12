import { FilePlus2, CheckCircle2, XCircle, Bell, CheckCheck } from 'lucide-react'

// Le backend n'a pas de champ "type" sur les notifications (juste titre + message),
// on déduit une icône approximative à partir de mots-clés du titre pour l'affichage.
function iconFor(titre = '') {
  const t = titre.toLowerCase()
  if (t.includes('approuv')) return { Icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' }
  if (t.includes('refus')) return { Icon: XCircle, color: 'bg-red-50 text-crimson-500' }
  if (t.includes('demande')) return { Icon: FilePlus2, color: 'bg-majorelle-50 text-majorelle-600' }
  return { Icon: Bell, color: 'bg-cream-dark text-ink-soft' }
}

function timeAgo(iso) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'À l’instant'
  if (mins < 60) return `il y a ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `il y a ${hours} h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `il y a ${days} j`
  return new Date(iso).toLocaleDateString('fr-FR')
}

export default function NotificationsPanel({ notifications, onMarkAllRead, onMarkRead }) {
  const unreadCount = notifications.filter((n) => !n.lu).length

  return (
    <div className="absolute right-0 top-full z-50 mt-2 w-96 overflow-hidden rounded-2xl border border-cream-dark bg-white shadow-[0_12px_40px_-12px_rgba(30,35,51,0.25)]">
      <div className="flex items-center justify-between border-b border-cream-dark px-4 py-3">
        <p className="font-display text-base text-ink">Notifications</p>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="flex items-center gap-1 text-xs font-medium text-majorelle-500 hover:underline"
          >
            <CheckCheck size={13} /> Tout marquer comme lu
          </button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-ink-soft">Aucune notification.</p>
        )}
        {notifications.map((n) => {
          const { Icon, color } = iconFor(n.titre)
          return (
            <button
              key={n.id}
              onClick={() => onMarkRead(n.id)}
              className={`flex w-full items-start gap-3 border-b border-cream-dark/60 px-4 py-3 text-left transition-colors last:border-0 hover:bg-cream/60 ${!n.lu ? 'bg-majorelle-50/50' : ''}`}
            >
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${color}`}>
                <Icon size={15} />
              </span>
              <span className="flex-1">
                <span className={`block text-sm ${!n.lu ? 'font-medium text-ink' : 'text-ink-soft'}`}>{n.titre}</span>
                <span className="block text-xs text-ink-soft">{n.message}</span>
                <span className="mt-0.5 block text-xs text-ink-soft/70">{timeAgo(n.dateCreation)}</span>
              </span>
              {!n.lu && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-majorelle-500" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
