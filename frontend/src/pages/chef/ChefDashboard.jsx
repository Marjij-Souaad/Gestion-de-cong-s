import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Users, ListChecks, CalendarDays, UserX, ArrowRight } from 'lucide-react'
import Card from '@/components/ui/Card'
import StatusBadge from '@/components/ui/StatusBadge'
import Avatar from '@/components/ui/Avatar'
import SearchPanel from '@/components/shared/SearchPanel'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { formatDate, nomComplet } from '@/utils/statut'
import { todayISODate } from '@/utils/dateUtils'

export default function ChefDashboard() {
  const { user } = useAuth()
  const [demandes, setDemandes] = useState([])
  const [employes, setEmployes] = useState([])
  const [showSearch, setShowSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.getDemandesService(user.serviceId),
      api.getEmployesParService(user.serviceId),
    ])
      .then(([d, e]) => {
        setDemandes([...d].sort((a, b) => b.id - a.id))
        setEmployes(e)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user.serviceId])

  const aTraiter = demandes.filter((d) => d.statut === 'EN_ATTENTE_CHEF')
  // todayISODate() utilise l'heure LOCALE du navigateur (et non UTC comme
  // `new Date().toISOString()`), pour éviter qu'un employé ne soit compté
  // "absent" ou "présent" avec un jour de décalage en fin/début de journée.
  const today = todayISODate()
  const absentsListe = demandes.filter((d) =>
    d.statut === 'APPROUVEE' && d.dateDebut <= today && d.dateFin >= today
  )
  const absentsAujourdhui = absentsListe.length
  const disponibles = Math.max(employes.length - absentsAujourdhui, 0)
  const recentes = demandes.slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-majorelle-600 to-majorelle-500 px-7 py-7 text-white shadow-[0_16px_40px_-18px_rgba(46,63,158,0.5)]">
        <div className="zellige-corner pointer-events-none absolute inset-0" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-wide text-majorelle-100/80">
              Service {user.serviceNom}{user.bureau ? ` · Bureau ${user.bureau}` : ''}
            </p>
            <h2 className="mt-1 font-display text-xl">Tableau de bord — Chef de service</h2>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); setShowSearch(true) }}
            className="flex w-full max-w-xs items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur"
          >
            <Search size={15} className="text-white/70" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowSearch(true)}
              placeholder="Rechercher un employé de l'équipe..."
              className="w-full bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
          </form>
        </div>
      </div>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      <div className="grid gap-5 md:grid-cols-3">
        <Link to="/app/chef/demandes" className="block">
          <Card className="p-5 transition-shadow hover:shadow-[0_16px_40px_-16px_rgba(30,35,51,0.25)]">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-soft">Demandes à traiter</p>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-majorelle-50 text-majorelle-600"><ListChecks size={16} /></span>
            </div>
            <p className="mt-2 font-display text-3xl text-majorelle-600">{aTraiter.length}</p>
          </Card>
        </Link>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">Employés absents aujourd'hui</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-50 text-gold-600"><UserX size={16} /></span>
          </div>
          <p className="mt-2 font-display text-3xl text-gold-600">{absentsAujourdhui}</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">Employés disponibles</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Users size={16} /></span>
          </div>
          <p className="mt-2 font-display text-3xl text-emerald-600">{disponibles}</p>
        </Card>
      </div>

      {absentsListe.length > 0 && (
        <Card className="p-5">
          <p className="mb-3 flex items-center gap-2 font-display text-base text-ink">
            <UserX size={16} className="text-gold-600" /> Absents aujourd'hui
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {absentsListe.map((d) => (
              <div key={d.id} className="flex items-center gap-3 rounded-xl border border-cream-dark px-3 py-2.5">
                <Avatar prenom={d.employe?.prenom} nom={d.employe?.nom} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{nomComplet(d.employe)}</p>
                  <p className="truncate text-xs text-ink-soft">
                    {d.typeConge?.libelle} · de retour le {formatDate(d.dateFin)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-lg text-ink">Activité récente — Service {user.serviceNom}</p>
          <div className="flex items-center gap-4">
            <Link to="/app/chef/calendrier" className="flex items-center gap-1.5 text-sm font-medium text-majorelle-500 hover:underline">
              <CalendarDays size={14} /> Calendrier équipe
            </Link>
            <Link to="/app/chef/demandes" className="flex items-center gap-1.5 text-sm font-medium text-majorelle-500 hover:underline">
              Voir toutes les demandes <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-ink-soft">
            <tr className="border-b border-cream-dark">
              <th className="pb-2 font-medium">Employé</th>
              <th className="pb-2 font-medium">Type</th>
              <th className="pb-2 font-medium">Période</th>
              <th className="pb-2 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={4} className="py-6 text-center text-ink-soft">Chargement...</td></tr>
            )}
            {!loading && recentes.length === 0 && (
              <tr><td colSpan={4} className="py-6 text-center text-ink-soft">Aucune demande pour ce service.</td></tr>
            )}
            {recentes.map((d) => (
              <tr key={d.id} className="border-b border-cream-dark/60 last:border-0">
                <td className="py-2.5">{nomComplet(d.employe)}</td>
                <td className="py-2.5">{d.typeConge?.libelle}</td>
                <td className="py-2.5">{formatDate(d.dateDebut)} → {formatDate(d.dateFin)}</td>
                <td className="py-2.5"><StatusBadge status={d.statut} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {showSearch && (
        <SearchPanel role="chef" serviceId={user.serviceId} initialQuery={query} onClose={() => setShowSearch(false)} />
      )}
    </div>
  )
}
