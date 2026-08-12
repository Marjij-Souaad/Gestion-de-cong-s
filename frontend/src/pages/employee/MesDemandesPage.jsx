import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Filter, XCircle } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import DocumentActions from '@/components/shared/DocumentActions'
import { Select } from '@/components/ui/Field'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { formatDate } from '@/utils/statut'

export default function MesDemandesPage() {
  const { user } = useAuth()
  const [demandes, setDemandes] = useState([])
  const [filtre, setFiltre] = useState('Toutes')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function reload() {
    setLoading(true)
    api.getDemandesEmploye(user.id)
      .then((d) => setDemandes([...d].sort((a, b) => b.id - a.id)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(reload, [user.id])

  async function annuler(id) {
    if (!confirm('Annuler cette demande ?')) return
    try {
      await api.annulerDemande(id, user.id)
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  const liste = filtre === 'Toutes' ? demandes : demandes.filter((d) => d.statut === filtre)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-ink-soft" />
          <Select value={filtre} onChange={(e) => setFiltre(e.target.value)} className="w-56">
            <option value="Toutes">Toutes</option>
            <option value="EN_ATTENTE_CHEF">En attente (chef)</option>
            <option value="EN_ATTENTE_RH">En attente (RH)</option>
            <option value="APPROUVEE">Approuvée</option>
            <option value="REFUSEE">Refusée</option>
            <option value="ANNULEE">Annulée</option>
          </Select>
        </div>
        <Link to="/app/employe/nouvelle-demande"><Button>Nouvelle demande</Button></Link>
      </div>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      <Card className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-dark/40 text-ink-soft">
            <tr>
              <th className="px-4 py-3 font-medium">N°</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Date début</th>
              <th className="px-4 py-3 font-medium">Date fin</th>
              <th className="px-4 py-3 font-medium">Durée</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-ink-soft">Chargement...</td></tr>
            )}
            {!loading && liste.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-ink-soft">Aucune demande.</td></tr>
            )}
            {liste.map((d) => (
              <tr key={d.id} className="border-t border-cream-dark">
                <td className="px-4 py-3">#{d.id}</td>
                <td className="px-4 py-3">{d.typeConge?.libelle}</td>
                <td className="px-4 py-3">{formatDate(d.dateDebut)}</td>
                <td className="px-4 py-3">{formatDate(d.dateFin)}</td>
                <td className="px-4 py-3">{d.nbJours} jours</td>
                <td className="px-4 py-3"><StatusBadge status={d.statut} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {(d.statut === 'EN_ATTENTE_CHEF' || d.statut === 'BROUILLON') && (
                      <button
                        onClick={() => annuler(d.id)}
                        title="Annuler la demande"
                        className="text-ink-soft hover:text-crimson-500"
                      >
                        <XCircle size={16} />
                      </button>
                    )}
                    <DocumentActions demande={d} employe={user} role="employe" />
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
