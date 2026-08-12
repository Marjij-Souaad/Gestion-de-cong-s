import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, Clock, FilePlus, History } from 'lucide-react'
import Card from '@/components/ui/Card'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'

// Icône/couleur selon le type d'événement retourné par le backend
// (voir /historique/demande/{id} — action textuelle du type "RH a approuvé...").
function eventMeta(action = '') {
  const a = action.toLowerCase()
  if (a.includes('approuv') || a.includes('valid')) return { Icon: CheckCircle2, color: 'text-emerald-500' }
  if (a.includes('refus')) return { Icon: XCircle, color: 'text-crimson-500' }
  if (a.includes('attente') || a.includes('envoy')) return { Icon: Clock, color: 'text-gold-500' }
  return { Icon: FilePlus, color: 'text-majorelle-500' }
}

function formatDateHeure(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function HistoriquePage() {
  const { user } = useAuth()
  const [historique, setHistorique] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        // Le journal d'activité est reconstitué à partir de l'historique de
        // chaque demande de congé concernée par l'utilisateur : ses propres
        // demandes pour l'Employé, celles de son service pour le Chef,
        // toutes les demandes (tous services) pour le RH.
        const demandes = user.routeRole === 'rh'
          ? await api.getDemandes()
          : user.routeRole === 'chef'
          ? await api.getDemandesService(user.serviceId)
          : await api.getDemandesEmploye(user.id)

        const parDemande = await Promise.all(
          demandes.map((d) => api.getHistorique(d.id).catch(() => []))
        )

        const evenements = parDemande
          .flatMap((liste, i) => (liste || []).map((h) => ({ ...h, demandeId: demandes[i].id })))
          .sort((a, b) => new Date(b.date) - new Date(a.date))

        if (!cancelled) setHistorique(evenements)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [user.id, user.routeRole, user.serviceId])

  return (
    <Card className="p-6">
      <p className="mb-5 font-display text-lg text-ink">
        {user.routeRole === 'rh' ? 'Historique de toutes les demandes' : user.routeRole === 'chef' ? 'Historique des activités du service' : 'Historique de mes activités'}
      </p>

      {error && <p className="mb-4 text-sm text-crimson-500">{error}</p>}

      {loading ? (
        <p className="py-8 text-center text-sm text-ink-soft">Chargement de l'historique...</p>
      ) : historique.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <History className="text-ink-soft/40" size={26} />
          <p className="text-sm text-ink-soft">Aucune activité enregistrée pour le moment.</p>
        </div>
      ) : (
        <ul className="space-y-5">
          {historique.map((h, i) => {
            const { Icon, color } = eventMeta(h.action)
            return (
              <li key={h.id || i} className="flex gap-3">
                <Icon className={`mt-0.5 shrink-0 ${color}`} size={18} />
                <div className="flex-1 border-b border-cream-dark pb-4 last:border-0">
                  <p className="text-sm text-ink">
                    {h.action} <span className="text-ink-soft">— demande #{h.demandeId}</span>
                  </p>
                  <p className="text-xs text-ink-soft">{formatDateHeure(h.date)}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
