import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import Card from '@/components/ui/Card'
import Avatar from '@/components/ui/Avatar'
import { api } from '@/utils/api'
import { roleLabel } from '@/data/navigation'
import { toRouteRole } from '@/utils/roles'

export default function ComptesEnAttentePage() {
  const [comptes, setComptes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function reload() {
    setLoading(true)
    api.getComptesEnAttente()
      .then(setComptes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(reload, [])

  async function approuver(id) {
    try {
      await api.approuverCompte(id)
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  async function refuser(id) {
    if (!confirm('Refuser cette demande de compte ?')) return
    try {
      await api.refuserCompte(id)
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        Toutes les nouvelles inscriptions apparaissent ici, tous services confondus — en particulier
        les demandes Chef de service et RH, que les chefs de service ne peuvent pas approuver eux-mêmes.
      </p>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      <Card className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-dark/40 text-ink-soft">
            <tr>
              <th className="px-4 py-3 font-medium">Personne</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Service</th>
              <th className="px-4 py-3 font-medium">Rôle demandé</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-ink-soft">Chargement...</td></tr>
            )}
            {!loading && comptes.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-ink-soft">Aucune demande de compte en attente.</td></tr>
            )}
            {comptes.map((c) => (
              <tr key={c.id} className="border-t border-cream-dark">
                <td className="flex items-center gap-2.5 px-4 py-3">
                  <Avatar prenom={c.prenom} nom={c.nom} size="sm" />
                  <span className="font-medium text-ink">{c.prenom} {c.nom}</span>
                </td>
                <td className="px-4 py-3 text-ink-soft">{c.email}</td>
                <td className="px-4 py-3 text-ink-soft">{c.service?.nom || '—'}</td>
                <td className="px-4 py-3 text-ink-soft">{roleLabel[toRouteRole(c.role)]}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => approuver(c.id)} title="Approuver" className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100">
                      <Check size={15} />
                    </button>
                    <button onClick={() => refuser(c.id)} title="Refuser" className="rounded-lg bg-red-50 p-1.5 text-crimson-500 hover:bg-red-100">
                      <X size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
