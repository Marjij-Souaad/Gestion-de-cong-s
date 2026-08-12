import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, Users, Clock, CheckCircle2, XCircle,
  Building2, ListChecks, BarChart3, CalendarDays, TrendingUp, ArrowUpRight,
} from 'lucide-react'
import Card from '@/components/ui/Card'
import DonutChart from '@/components/charts/DonutChart'
import BarChart from '@/components/charts/BarChart'
import SearchPanel from '@/components/shared/SearchPanel'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { serviceNom } from '@/utils/statut'

export default function RHDashboard() {
  const { user } = useAuth()
  const [showSearch, setShowSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [stats, setStats] = useState(null)
  const [demandes, setDemandes] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.getStatsRH(), api.getDemandes()])
      .then(([s, d]) => { setStats(s); setDemandes(d) })
      .catch((err) => setError(err.message))
  }, [])

  const parService = demandes.reduce((acc, d) => {
    const nom = serviceNom(d.employe)
    acc[nom] = (acc[nom] || 0) + 1
    return acc
  }, {})
  const barData = Object.entries(parService).map(([label, value]) => ({ label, value }))

  const donutData = stats ? [
    { label: 'Approuvées', value: stats.demandesApprouvees, color: 'var(--color-emerald-500)' },
    { label: 'En attente', value: stats.demandesEnAttente, color: 'var(--color-gold-400)' },
    { label: 'Refusées', value: stats.demandesRefusees, color: 'var(--color-crimson-500)' },
  ] : []

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-majorelle-700 via-majorelle-600 to-majorelle-500 px-7 py-8 text-white shadow-[0_20px_50px_-20px_rgba(46,63,158,0.55)]">
        <div className="zellige-corner pointer-events-none absolute inset-0" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-wide text-majorelle-100/80">Espace Ressources Humaines</p>
            <h2 className="mt-1 font-display text-2xl">Bonjour {user.prenom}, bienvenue sur votre tableau de bord</h2>
            <p className="mt-1 text-sm text-majorelle-100/80">Vue d'ensemble des congés et du personnel — {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); setShowSearch(true) }}
            className="flex w-full max-w-sm items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur"
          >
            <Search size={16} className="text-white/70" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowSearch(true)}
              placeholder="Rechercher un employé..."
              className="w-full bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
          </form>
        </div>
      </div>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      {/* KPIs */}
      <div className="grid gap-5 md:grid-cols-4">
        <Kpi label="Employés" value={stats?.totalEmployes ?? '—'} icon={Users} accent="majorelle" trend="Effectif total" />
        <Kpi label="Demandes en cours" value={stats?.demandesEnAttente ?? '—'} icon={Clock} accent="gold" trend="À traiter" />
        <Kpi label="Approuvées" value={stats?.demandesApprouvees ?? '—'} icon={CheckCircle2} accent="emerald" trend="Toutes périodes" />
        <Kpi label="Refusées" value={stats?.demandesRefusees ?? '—'} icon={XCircle} accent="crimson" trend="Toutes périodes" />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <div className="mb-5">
            <p className="font-display text-lg text-ink">Congés par service</p>
            <p className="text-sm text-ink-soft">Répartition du nombre de demandes</p>
          </div>
          {barData.length > 0 ? <BarChart data={barData} /> : <p className="text-sm text-ink-soft">Aucune donnée pour le moment.</p>}
        </Card>

        <Card className="p-6 lg:col-span-2">
          <p className="mb-1 font-display text-lg text-ink">Statut des demandes</p>
          <p className="mb-5 text-sm text-ink-soft">Vue globale</p>
          {donutData.length > 0 ? <DonutChart data={donutData} /> : <p className="text-sm text-ink-soft">Aucune donnée pour le moment.</p>}
        </Card>
      </div>

      {/* Accès rapides */}
      <Card className="p-6">
        <p className="mb-4 font-display text-lg text-ink">Accès rapides</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickLink to="/app/rh/demandes" icon={ListChecks} label="Toutes les demandes" color="majorelle" />
          <QuickLink to="/app/rh/employes" icon={Users} label="Gestion des employés" color="gold" />
          <QuickLink to="/app/rh/services" icon={Building2} label="Services" color="emerald" />
          <QuickLink to="/app/rh/statistiques" icon={BarChart3} label="Statistiques" color="crimson" />
          <QuickLink to="/app/rh/calendrier" icon={CalendarDays} label="Calendrier global" color="majorelle" />
          <QuickLink to="/app/rh/messagerie" icon={TrendingUp} label="Messagerie" color="gold" />
        </div>
      </Card>

      {showSearch && (
        <SearchPanel role="rh" initialQuery={query} onClose={() => setShowSearch(false)} />
      )}
    </div>
  )
}

const accentStyles = {
  majorelle: { bg: 'bg-majorelle-50', text: 'text-majorelle-600' },
  gold: { bg: 'bg-gold-50', text: 'text-gold-600' },
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600' },
  crimson: { bg: 'bg-red-50', text: 'text-crimson-500' },
}

function Kpi({ label, value, icon: Icon, accent, trend }) {
  const s = accentStyles[accent]
  return (
    <Card className="group relative overflow-hidden p-5 transition-shadow hover:shadow-[0_16px_40px_-16px_rgba(30,35,51,0.25)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-ink-soft">{label}</p>
          <p className={`mt-2 font-display text-3xl ${s.text}`}>{value}</p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.bg} ${s.text}`}>
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 flex items-center gap-1 text-xs text-ink-soft/80">
        <TrendingUp size={12} /> {trend}
      </p>
    </Card>
  )
}

function QuickLink({ to, icon: Icon, label, color }) {
  const s = accentStyles[color]
  return (
    <Link
      to={to}
      className="group flex items-center justify-between rounded-xl border border-cream-dark bg-white px-4 py-3.5 transition-colors hover:border-majorelle-300 hover:bg-cream/60"
    >
      <span className="flex items-center gap-3">
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${s.bg} ${s.text}`}>
          <Icon size={16} />
        </span>
        <span className="text-sm font-medium text-ink">{label}</span>
      </span>
      <ArrowUpRight size={15} className="text-ink-soft/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  )
}
