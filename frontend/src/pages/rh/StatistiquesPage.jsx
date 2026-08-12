import { useEffect, useMemo, useState } from 'react'
import { TrendingUp, Clock, CheckCircle2, Award } from 'lucide-react'
import Card from '@/components/ui/Card'
import DonutChart from '@/components/charts/DonutChart'
import BarChart from '@/components/charts/BarChart'
import { api } from '@/utils/api'
import { serviceNom, nomComplet } from '@/utils/statut'
import { parseISODate } from '@/utils/dateUtils'

const COULEURS_TYPES = [
  'var(--color-majorelle-500)',
  'var(--color-gold-400)',
  'var(--color-emerald-500)',
  'var(--color-crimson-400)',
  'var(--color-sky-500, #0ea5e9)',
  'var(--color-purple-500, #a855f7)',
]

const MOIS_LABEL = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']

export default function StatistiquesPage() {
  const [demandes, setDemandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getDemandes()
      .then(setDemandes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // Répartition par type de congé
  const parType = useMemo(() => {
    const map = new Map()
    demandes.forEach((d) => {
      const label = d.typeConge?.libelle || 'Autre'
      map.set(label, (map.get(label) || 0) + 1)
    })
    return [...map.entries()].map(([label, value], i) => ({
      label, value, color: COULEURS_TYPES[i % COULEURS_TYPES.length],
    }))
  }, [demandes])

  // Évolution mensuelle (année en cours)
  const parMois = useMemo(() => {
    const anneeActuelle = new Date().getFullYear()
    const counts = Array(12).fill(0)
    demandes.forEach((d) => {
      // parseISODate() évite qu'une date de début en tout début de mois
      // (ex: "2026-01-01") ne bascule sur le mois précédent à cause du
      // décalage de fuseau horaire introduit par `new Date("YYYY-MM-DD")`.
      const date = parseISODate(d.dateDebut)
      if (date && date.getFullYear() === anneeActuelle) counts[date.getMonth()]++
    })
    return counts.map((value, i) => ({ label: MOIS_LABEL[i], value }))
  }, [demandes])

  // Toutes les divisions/services, par nombre de demandes
  const parService = useMemo(() => {
    const map = new Map()
    demandes.forEach((d) => {
      const nom = serviceNom(d.employe)
      map.set(nom, (map.get(nom) || 0) + 1)
    })
    return [...map.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
  }, [demandes])

  // Classement des employés par nombre total de jours de congé pris (approuvés)
  const topEmployes = useMemo(() => {
    const map = new Map()
    demandes
      .filter((d) => d.statut === 'APPROUVEE')
      .forEach((d) => {
        if (!d.employe) return
        const cur = map.get(d.employe.id) || { employe: d.employe, jours: 0 }
        cur.jours += d.nbJours || 0
        map.set(d.employe.id, cur)
      })
    return [...map.values()].sort((a, b) => b.jours - a.jours).slice(0, 5)
  }, [demandes])

  const total = demandes.length
  const approuvees = demandes.filter((d) => d.statut === 'APPROUVEE').length
  const refusees = demandes.filter((d) => d.statut === 'REFUSEE').length
  const traitees = approuvees + refusees
  const tauxApprobation = traitees > 0 ? Math.round((approuvees / traitees) * 100) : 0
  const dureeMoyenne = total > 0
    ? (demandes.reduce((sum, d) => sum + (d.nbJours || 0), 0) / total).toFixed(1)
    : 0

  if (loading) return <p className="text-ink-soft">Chargement...</p>
  if (error) return <p className="text-crimson-500">{error}</p>

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">Taux d'approbation</p>
            <CheckCircle2 size={18} className="text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-3xl text-emerald-600">{tauxApprobation}%</p>
          <p className="mt-1 text-xs text-ink-soft">{approuvees} approuvées / {traitees} traitées</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">Durée moyenne</p>
            <Clock size={18} className="text-majorelle-600" />
          </div>
          <p className="mt-2 font-display text-3xl text-majorelle-600">{dureeMoyenne}</p>
          <p className="mt-1 text-xs text-ink-soft">jours par demande</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">Total demandes</p>
            <TrendingUp size={18} className="text-gold-600" />
          </div>
          <p className="mt-2 font-display text-3xl text-gold-600">{total}</p>
          <p className="mt-1 text-xs text-ink-soft">toutes périodes confondues</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-soft">Refusées</p>
            <span className="text-crimson-500">✕</span>
          </div>
          <p className="mt-2 font-display text-3xl text-crimson-500">{refusees}</p>
          <p className="mt-1 text-xs text-ink-soft">sur {traitees} traitées</p>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <p className="mb-1 font-display text-lg text-ink">Répartition par type de congé</p>
          <p className="mb-5 text-sm text-ink-soft">Toutes demandes confondues</p>
          {parType.length > 0 ? <DonutChart data={parType} /> : <p className="text-sm text-ink-soft">Aucune donnée.</p>}
        </Card>

        <Card className="p-6">
          <p className="mb-1 font-display text-lg text-ink">Évolution mensuelle ({new Date().getFullYear()})</p>
          <p className="mb-5 text-sm text-ink-soft">Nombre de demandes par mois</p>
          <BarChart data={parMois} color="var(--color-gold-400)" />
        </Card>
      </div>

      <Card className="p-6">
        <p className="mb-1 font-display text-lg text-ink">Demandes par division</p>
        <p className="mb-5 text-sm text-ink-soft">Classement de toutes les divisions</p>
        {parService.length > 0 ? <BarChart data={parService} /> : <p className="text-sm text-ink-soft">Aucune donnée.</p>}
      </Card>

      <Card className="p-6">
        <p className="mb-4 flex items-center gap-2 font-display text-lg text-ink">
          <Award size={18} className="text-gold-600" /> Top 5 — jours de congé pris
        </p>
        {topEmployes.length === 0 && <p className="text-sm text-ink-soft">Aucune demande approuvée pour le moment.</p>}
        <ul className="space-y-3">
          {topEmployes.map((t, i) => (
            <li key={t.employe.id} className="flex items-center justify-between border-b border-cream-dark/60 pb-3 last:border-0">
              <span className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-dark text-xs font-semibold text-ink-soft">
                  {i + 1}
                </span>
                <span className="text-sm font-medium text-ink">{nomComplet(t.employe)}</span>
              </span>
              <span className="text-sm font-semibold text-majorelle-600">{t.jours} jours</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
