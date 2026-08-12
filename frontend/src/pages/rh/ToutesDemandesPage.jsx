import { useEffect, useState } from 'react'
import { Check, X, Filter } from 'lucide-react'
import Card from '@/components/ui/Card'
import StatusBadge from '@/components/ui/StatusBadge'
import DocumentActions from '@/components/shared/DocumentActions'
import { Select } from '@/components/ui/Field'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { formatDate, nomComplet, serviceNom } from '@/utils/statut'

export default function ToutesDemandesPage() {
  const { user } = useAuth()
  const [demandes, setDemandes] = useState([])
  const [filtre, setFiltre] = useState('EN_ATTENTE_RH')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function reload() {
    setLoading(true)
    api.getDemandes()
      .then((d) => setDemandes([...d].sort((a, b) => b.id - a.id)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(reload, [])

  async function traiter(id, approuve) {
    const commentaire = approuve ? 'Approuvé par le RH' : prompt('Motif du refus :') || ''
    if (!approuve && commentaire === null) return
    try {
      await api.validerRH(id, approuve, commentaire, user.id)
      reload()
      window.dispatchEvent(new Event('gsm:refresh-badges'))
    } catch (err) {
      alert(err.message)
    }
  }

  const liste = filtre === 'Toutes' ? demandes : demandes.filter((d) => d.statut === filtre)

  return (
    <div className="space-y-4">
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

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      <Card className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-dark/40 text-ink-soft">
            <tr>
              <th className="px-4 py-3 font-medium">N°</th>
              <th className="px-4 py-3 font-medium">Employé</th>
              <th className="px-4 py-3 font-medium">Service</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Période</th>
              <th className="px-4 py-3 font-medium">Durée</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={8} className="px-4 py-6 text-center text-ink-soft">Chargement...</td></tr>
            )}
            {!loading && liste.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-6 text-center text-ink-soft">Aucune demande.</td></tr>
            )}
            {liste.map((d) => (
              <tr key={d.id} className="border-t border-cream-dark">
                <td className="px-4 py-3">#{d.id}</td>
                <td className="px-4 py-3">{nomComplet(d.employe)}</td>
                <td className="px-4 py-3">{serviceNom(d.employe)}</td>
                <td className="px-4 py-3">{d.typeConge?.libelle}</td>
                <td className="px-4 py-3">{formatDate(d.dateDebut)} → {formatDate(d.dateFin)}</td>
                <td className="px-4 py-3">{d.nbJours} jours</td>
                <td className="px-4 py-3"><StatusBadge status={d.statut} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {d.statut === 'EN_ATTENTE_RH' ? (
                      <div className="flex gap-1.5">
                        <button onClick={() => traiter(d.id, true)} className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100"><Check size={15} /></button>
                        <button onClick={() => traiter(d.id, false)} className="rounded-lg bg-red-50 p-1.5 text-crimson-500 hover:bg-red-100"><X size={15} /></button>
                      </div>
                    ) : (
                      <span className="text-xs text-ink-soft">—</span>
                    )}
                    <DocumentActions demande={d} employe={d.employe} role="rh" />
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
