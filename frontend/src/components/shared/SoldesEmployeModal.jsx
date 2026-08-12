import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import Card from '@/components/ui/Card'
import { api } from '@/utils/api'

export default function SoldesEmployeModal({ employe, onClose }) {
  const [soldes, setSoldes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getHistoriqueSolde(employe.id)
      .then(setSoldes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [employe.id])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm" onClick={onClose}>
      <Card className="w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-lg text-ink">Congés — {employe.prenom} {employe.nom}</p>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark">
            <X size={16} />
          </button>
        </div>

        {error && <p className="text-sm text-crimson-500">{error}</p>}
        {loading && <p className="text-sm text-ink-soft">Chargement...</p>}
        {!loading && soldes.length === 0 && (
          <p className="text-sm text-ink-soft">Aucun solde enregistré pour cet employé.</p>
        )}

        {!loading && soldes.length > 0 && (
          <table className="w-full text-left text-sm">
            <thead className="text-ink-soft">
              <tr className="border-b border-cream-dark">
                <th className="pb-2 font-medium">Année</th>
                <th className="pb-2 font-medium">Total</th>
                <th className="pb-2 font-medium">Consommé</th>
                <th className="pb-2 font-medium">Restant</th>
              </tr>
            </thead>
            <tbody>
              {soldes.map((s) => (
                <tr key={s.id} className="border-b border-cream-dark/60 last:border-0">
                  <td className="py-2 font-medium text-ink">{s.annee}</td>
                  <td className="py-2">{s.soldeTotal} j</td>
                  <td className="py-2">{s.consomme} j</td>
                  <td className="py-2 font-medium text-emerald-600">{s.restant} j</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
