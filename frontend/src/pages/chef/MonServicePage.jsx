import { useEffect, useMemo, useState } from 'react'
import { Search, Mail, Phone, Building2, Users, CalendarRange } from 'lucide-react'
import Card from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import SoldesEmployeModal from '@/components/shared/SoldesEmployeModal'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { roleLabel } from '@/data/navigation'
import { toRouteRole } from '@/utils/roles'

export default function MonServicePage() {
  const { user } = useAuth()
  const [employes, setEmployes] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selection, setSelection] = useState(null) // employé dont on regarde les soldes

  useEffect(() => {
    api.getEmployesParService(user.serviceId)
      .then(setEmployes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user.serviceId])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return employes
    return employes.filter((e) =>
      [e.nom, e.prenom, e.fonction, roleLabel[toRouteRole(e.role)]].filter(Boolean).some((f) => f.toLowerCase().includes(q))
    )
  }, [employes, query])

  const nbEmployes = employes.filter((e) => e.role === 'EMPLOYE').length

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-majorelle-50 text-majorelle-600">
            <Users size={18} />
          </span>
          <div>
            <p className="text-xs text-ink-soft">Effectif total</p>
            <p className="font-display text-xl text-ink">{employes.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Users size={18} />
          </span>
          <div>
            <p className="text-xs text-ink-soft">Employés</p>
            <p className="font-display text-xl text-ink">{nbEmployes}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-50 text-gold-600">
            <Building2 size={18} />
          </span>
          <div>
            <p className="text-xs text-ink-soft">Service</p>
            <p className="truncate font-display text-base text-ink">{user.serviceNom}</p>
          </div>
        </Card>
      </div>

      <Card className="flex items-center gap-2 p-3">
        <Search size={16} className="text-ink-soft" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un membre de l'équipe..."
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </Card>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading && <p className="text-sm text-ink-soft">Chargement...</p>}
        {!loading && filtered.length === 0 && (
          <p className="text-sm text-ink-soft">Aucun membre trouvé.</p>
        )}
        {filtered.map((emp) => (
          <Card key={emp.id} className="p-5">
            <div className="flex items-center gap-3">
              <Avatar prenom={emp.prenom} nom={emp.nom} />
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{emp.prenom} {emp.nom}</p>
                <p className="truncate text-xs text-ink-soft">{roleLabel[toRouteRole(emp.role)]} · {emp.fonction}</p>
              </div>
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-ink-soft">
              <p className="flex items-center gap-1.5"><Mail size={12} /> {emp.email}</p>
              {emp.telephone && <p className="flex items-center gap-1.5"><Phone size={12} /> {emp.telephone}</p>}
              {emp.office?.nom && <p className="flex items-center gap-1.5"><Building2 size={12} /> {emp.office.nom}</p>}
            </div>
            <button
              onClick={() => setSelection(emp)}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-cream-dark py-1.5 text-xs font-medium text-majorelle-600 hover:bg-majorelle-50"
            >
              <CalendarRange size={13} /> Voir ses congés par année
            </button>
          </Card>
        ))}
      </div>

      {selection && (
        <SoldesEmployeModal employe={selection} onClose={() => setSelection(null)} />
      )}
    </div>
  )
}
