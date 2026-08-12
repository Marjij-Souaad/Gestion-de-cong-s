import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, UserRound, ListChecks, MessageCircle } from 'lucide-react'
import { api } from '@/utils/api'
import { roleLabel } from '@/data/navigation'
import { toRouteRole, basePathByRouteRole } from '@/utils/roles'
import Avatar from '@/components/ui/Avatar'

export default function SearchPanel({ role, serviceId, initialQuery = '', onClose }) {
  const [query, setQuery] = useState(initialQuery)
  const [employes, setEmployes] = useState([])
  const navigate = useNavigate()
  const basePath = basePathByRouteRole[role] || '/app/employe'

  useEffect(() => {
    api.getEmployes().then(setEmployes).catch(() => setEmployes([]))
  }, [])

  const scoped = useMemo(() => {
    // Le chef ne voit que les membres de son propre service (+ RH)
    if (role === 'chef') {
      return employes.filter((e) => e.service?.id === serviceId || e.role === 'RH')
    }
    // L'Employé n'a pas accès à l'annuaire du personnel (réservé au RH) : la
    // recherche est volontairement limitée à ses interlocuteurs hiérarchiques
    // directs (son chef de service et le RH), pour pouvoir les contacter sans
    // pouvoir consulter la liste complète des employés.
    if (role === 'employe') {
      return employes.filter((e) => (e.service?.id === serviceId && e.role === 'CHEF_SERVICE') || e.role === 'RH')
    }
    return employes
  }, [employes, role, serviceId])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = q
      ? scoped.filter((e) =>
          [e.nom, e.prenom, e.service?.nom, roleLabel[toRouteRole(e.role)], e.fonction]
            .filter(Boolean)
            .some((field) => field.toLowerCase().includes(q))
        )
      : scoped.slice(0, 6)
    return base
  }, [scoped, query])

  function goProfil(emp) {
    onClose()
    navigate(`${basePath}/employes?employe=${emp.id}`)
  }

  function goDemandes(emp) {
    onClose()
    navigate(`${basePath}/demandes?employe=${emp.id}`)
  }

  function goMessagerie(emp) {
    onClose()
    navigate(`${basePath}/messagerie?employe=${emp.id}`)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-24 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-cream-dark bg-white shadow-[0_24px_60px_-20px_rgba(30,35,51,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-cream-dark px-4 py-3">
          <Search size={18} className="text-ink-soft" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un employé par nom, service ou rôle..."
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-soft/50 focus:outline-none"
          />
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark" aria-label="Fermer">
            <X size={16} />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-ink-soft">Aucun employé trouvé.</p>
          )}
          {results.map((emp) => (
            <div key={emp.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-cream/60">
              <Avatar prenom={emp.prenom} nom={emp.nom} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{emp.prenom} {emp.nom}</p>
                <p className="truncate text-xs text-ink-soft">{emp.service?.nom || '—'} · {roleLabel[toRouteRole(emp.role)]}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                {role !== 'employe' && (
                  <button onClick={() => goProfil(emp)} title="Voir le profil" className="rounded-lg p-1.5 text-ink-soft hover:bg-majorelle-50 hover:text-majorelle-600">
                    <UserRound size={15} />
                  </button>
                )}
                {role !== 'employe' && (
                  <button onClick={() => goDemandes(emp)} title="Ses demandes" className="rounded-lg p-1.5 text-ink-soft hover:bg-gold-50 hover:text-gold-600">
                    <ListChecks size={15} />
                  </button>
                )}
                <button onClick={() => goMessagerie(emp)} title="Ouvrir la conversation" className="rounded-lg p-1.5 text-ink-soft hover:bg-emerald-50 hover:text-emerald-600">
                  <MessageCircle size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
