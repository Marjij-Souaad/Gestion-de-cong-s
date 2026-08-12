import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { formatDate, isEnAttente } from '@/utils/statut'

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [demandes, setDemandes] = useState([])
  const [solde, setSolde] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [d, s] = await Promise.all([
          api.getDemandesEmploye(user.id),
          api.getSolde(user.id),
        ])
        if (!cancelled) {
          setDemandes([...d].sort((a, b) => b.id - a.id))
          setSolde(s)
        }
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [user.id])

  if (loading) return <p className="text-ink-soft">Chargement...</p>
  if (error) return <p className="text-crimson-500">{error}</p>

  const enAttente = demandes.filter((d) => isEnAttente(d.statut)).length
  const approuvees = demandes.filter((d) => d.statut === 'APPROUVEE').length
  const refusees = demandes.filter((d) => d.statut === 'REFUSEE').length
  const prochaine = demandes.find((d) => isEnAttente(d.statut)) || demandes[0]
  const pct = solde ? Math.round((solde.restant / solde.soldeTotal) * 100) : 0

  return (
    <div className="space-y-6">
      <p className="text-ink-soft">
        Bonjour, <span className="font-medium text-ink">{user.prenom} {user.nom}</span> 👋 — Service {user.serviceNom}
        {user.bureau ? ` · Bureau ${user.bureau}` : ''}
      </p>

      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-medium text-ink-soft">Solde de congés annuel</p>
          {solde ? (
            <div className="mt-4 flex items-center gap-4">
              <div
                className="flex h-24 w-24 items-center justify-center rounded-full"
                style={{ background: `conic-gradient(#0E8F6E ${pct}%, #F1ECDF ${pct}% 100%)` }}
              >
                <div className="flex h-[72px] w-[72px] flex-col items-center justify-center rounded-full bg-white">
                  <span className="font-display text-2xl text-majorelle-600">{solde.restant}</span>
                  <span className="text-[10px] text-ink-soft">jours restants</span>
                </div>
              </div>
              <p className="text-xs text-ink-soft">sur {solde.soldeTotal} jours</p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">Aucun solde trouvé.</p>
          )}
          <Link to="/app/employe/demandes"><Button variant="outline" className="mt-4 w-full">Voir le détail</Button></Link>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-ink-soft">Mes demandes</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-center justify-between"><span className="text-gold-600">● En attente</span><span>{enAttente}</span></li>
            <li className="flex items-center justify-between"><span className="text-emerald-600">● Approuvées</span><span>{approuvees}</span></li>
            <li className="flex items-center justify-between"><span className="text-crimson-500">● Refusées</span><span>{refusees}</span></li>
          </ul>
          <Link to="/app/employe/demandes"><Button variant="outline" className="mt-4 w-full">Voir toutes les demandes</Button></Link>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-ink-soft">Prochaine absence</p>
          {prochaine ? (
            <>
              <p className="mt-4 font-display text-lg text-ink">{prochaine.typeConge?.libelle || 'Congé'}</p>
              <p className="text-xs text-ink-soft">Du {formatDate(prochaine.dateDebut)} au {formatDate(prochaine.dateFin)}</p>
              <p className="mt-2 text-sm font-medium text-majorelle-600">{prochaine.nbJours} jours</p>
            </>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">Aucune demande enregistrée.</p>
          )}
          <Link to="/app/employe/calendrier"><Button variant="outline" className="mt-4 w-full">Voir le calendrier</Button></Link>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-lg text-ink">Demandes récentes</p>
          <Link to="/app/employe/nouvelle-demande"><Button>Nouvelle demande</Button></Link>
        </div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-cream-dark text-ink-soft">
              <th className="pb-2 font-medium">N°</th>
              <th className="pb-2 font-medium">Type de demande</th>
              <th className="pb-2 font-medium">Date début</th>
              <th className="pb-2 font-medium">Date fin</th>
              <th className="pb-2 font-medium">Durée</th>
              <th className="pb-2 font-medium">Statut</th>
              <th className="pb-2 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {demandes.length === 0 && (
              <tr><td colSpan={7} className="py-6 text-center text-ink-soft">Aucune demande pour le moment.</td></tr>
            )}
            {demandes.slice(0, 5).map((d) => (
              <tr key={d.id} className="border-b border-cream-dark/60 last:border-0">
                <td className="py-2.5">#{d.id}</td>
                <td className="py-2.5">{d.typeConge?.libelle}</td>
                <td className="py-2.5">{formatDate(d.dateDebut)}</td>
                <td className="py-2.5">{formatDate(d.dateFin)}</td>
                <td className="py-2.5">{d.nbJours} jours</td>
                <td className="py-2.5"><StatusBadge status={d.statut} /></td>
                <td className="py-2.5">
                  <Link to="/app/employe/demandes" className="inline-flex text-ink-soft hover:text-majorelle-500">
                    <Eye size={16} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
