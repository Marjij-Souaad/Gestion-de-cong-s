import { useEffect, useMemo, useState } from 'react'
import { Bell, FilePlus2, CheckCircle2, XCircle, MessageCircle, Paperclip, CheckCheck } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'

// Chaque notification concerne un événement précis lié à l'activité de l'utilisateur
// connecté : nouvelles demandes de congé, validations, refus, nouveaux messages,
// documents reçus... Le backend ne renvoie que titre + message (pas de champ "type"
// dédié), on déduit donc une catégorie à partir de mots-clés du titre, comme le fait
// déjà le panneau du topbar (voir NotificationsPanel.jsx).
const categories = [
  { id: 'toutes', label: 'Toutes' },
  { id: 'non-lues', label: 'Non lues' },
  { id: 'demande', label: 'Demandes' },
  { id: 'validation', label: 'Validations' },
  { id: 'refus', label: 'Refus' },
  { id: 'message', label: 'Messages' },
  { id: 'piece-jointe', label: 'Documents' },
]

function classify(titre = '') {
  const t = titre.toLowerCase()
  if (t.includes('pièce') || t.includes('document') || t.includes('fichier')) return 'piece-jointe'
  if (t.includes('message')) return 'message'
  if (t.includes('approuv') || t.includes('valid')) return 'validation'
  if (t.includes('refus')) return 'refus'
  if (t.includes('demande')) return 'demande'
  return 'autre'
}

const iconByCategory = {
  demande: { Icon: FilePlus2, color: 'bg-majorelle-50 text-majorelle-600' },
  validation: { Icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
  refus: { Icon: XCircle, color: 'bg-red-50 text-crimson-500' },
  message: { Icon: MessageCircle, color: 'bg-gold-50 text-gold-600' },
  'piece-jointe': { Icon: Paperclip, color: 'bg-cream-dark text-ink-soft' },
  autre: { Icon: Bell, color: 'bg-cream-dark text-ink-soft' },
}

function formatDateHeure(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [filtre, setFiltre] = useState('toutes')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function reload() {
    setLoading(true)
    api.getNotifications(user.id)
      .then((data) => setNotifications([...(data || [])].sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation))))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(reload, [user.id])

  const unreadCount = notifications.filter((n) => !n.lu).length

  const filtered = useMemo(() => {
    if (filtre === 'toutes') return notifications
    if (filtre === 'non-lues') return notifications.filter((n) => !n.lu)
    return notifications.filter((n) => classify(n.titre) === filtre)
  }, [notifications, filtre])

  async function marquerLue(id) {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, lu: true } : n)))
    try {
      await api.marquerNotificationLue(id)
    } catch {
      // silencieux : l'UI reste optimiste, une resynchronisation aura lieu au prochain reload
    }
  }

  async function marquerToutesLues() {
    const aLire = notifications.filter((n) => !n.lu)
    setNotifications((list) => list.map((n) => ({ ...n, lu: true })))
    await Promise.all(aLire.map((n) => api.marquerNotificationLue(n.id).catch(() => {})))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setFiltre(c.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filtre === c.id
                  ? 'border-majorelle-500 bg-majorelle-500 text-white'
                  : 'border-cream-dark bg-white text-ink-soft hover:border-majorelle-300'
              }`}
            >
              {c.label}
              {c.id === 'non-lues' && unreadCount > 0 && ` (${unreadCount})`}
            </button>
          ))}
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={marquerToutesLues}>
            <CheckCheck size={15} /> Tout marquer comme lu
          </Button>
        )}
      </div>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      <Card className="overflow-hidden p-0">
        {loading && <p className="px-5 py-10 text-center text-sm text-ink-soft">Chargement...</p>}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-5 py-16 text-center">
            <Bell className="text-ink-soft/40" size={26} />
            <p className="text-sm text-ink-soft">Aucune notification{filtre !== 'toutes' ? ' dans cette catégorie' : ''}.</p>
          </div>
        )}
        <ul>
          {filtered.map((n) => {
            const { Icon, color } = iconByCategory[classify(n.titre)]
            return (
              <li key={n.id}>
                <button
                  onClick={() => !n.lu && marquerLue(n.id)}
                  className={`flex w-full items-start gap-3.5 border-b border-cream-dark/60 px-5 py-4 text-left transition-colors last:border-0 hover:bg-cream/50 ${!n.lu ? 'bg-majorelle-50/40' : ''}`}
                >
                  <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${color}`}>
                    <Icon size={17} />
                  </span>
                  <span className="flex-1">
                    <span className={`block text-sm ${!n.lu ? 'font-semibold text-ink' : 'text-ink'}`}>{n.titre}</span>
                    <span className="mt-0.5 block text-sm text-ink-soft">{n.message}</span>
                    <span className="mt-1 block text-xs text-ink-soft/70">{formatDateHeure(n.dateCreation)}</span>
                  </span>
                  {!n.lu && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-majorelle-500" />}
                </button>
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}
