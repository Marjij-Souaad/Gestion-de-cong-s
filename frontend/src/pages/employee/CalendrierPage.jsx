import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, PartyPopper } from 'lucide-react'
import Card from '@/components/ui/Card'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { toISODate, formatDateFr } from '@/utils/dateUtils'

const jours = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
const moisLabel = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]

// Palette de couleurs distinctes attribuées à chaque employé (par id), pour
// que chef/RH puissent visuellement distinguer qui est en congé.
const PALETTE = [
  { bg: 'bg-majorelle-500', text: 'text-majorelle-600', soft: 'bg-majorelle-50' },
  { bg: 'bg-emerald-500', text: 'text-emerald-600', soft: 'bg-emerald-50' },
  { bg: 'bg-gold-500', text: 'text-gold-600', soft: 'bg-gold-50' },
  { bg: 'bg-crimson-400', text: 'text-crimson-500', soft: 'bg-red-50' },
  { bg: 'bg-sky-500', text: 'text-sky-600', soft: 'bg-sky-50' },
  { bg: 'bg-purple-500', text: 'text-purple-600', soft: 'bg-purple-50' },
  { bg: 'bg-pink-500', text: 'text-pink-600', soft: 'bg-pink-50' },
  { bg: 'bg-orange-500', text: 'text-orange-600', soft: 'bg-orange-50' },
]

function couleurPour(employeId) {
  return PALETTE[employeId % PALETTE.length]
}

// IMPORTANT : on utilise toISODate() (composantes locales) et non
// `date.toISOString().slice(0, 10)`, qui convertit en UTC et peut décaler
// la date affichée d'un jour selon le fuseau horaire du navigateur.
const toISO = toISODate

export default function CalendrierPage() {
  const { user } = useAuth()
  const vueEquipe = user.routeRole === 'chef' || user.routeRole === 'rh'

  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [demandes, setDemandes] = useState([])
  const [joursFeries, setJoursFeries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const chargerDemandes = user.routeRole === 'rh'
      ? api.getDemandes()
      : user.routeRole === 'chef'
      ? api.getDemandesService(user.serviceId)
      : api.getDemandesEmploye(user.id)

    Promise.all([chargerDemandes, api.getJoursFeries()])
      .then(([d, jf]) => {
        if (cancelled) return
        setDemandes(d.filter((dd) => dd.statut === 'APPROUVEE'))
        setJoursFeries(jf.filter((j) => j.actif))
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [user.id, user.routeRole, user.serviceId])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()

  // Grille du mois, alignée Lundi -> Dimanche
  const cells = useMemo(() => {
    const firstOfMonth = new Date(year, month, 1)
    const startOffset = (firstOfMonth.getDay() + 6) % 7 // 0 = Lundi
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const result = []
    for (let i = 0; i < startOffset; i++) result.push(null)
    for (let day = 1; day <= daysInMonth; day++) result.push(new Date(year, month, day))
    return result
  }, [year, month])

  function congesDuJour(date) {
    const iso = toISO(date)
    return demandes.filter((d) => iso >= d.dateDebut && iso <= d.dateFin)
  }

  function ferieDuJour(date) {
    const iso = toISO(date)
    return joursFeries.find((jf) => iso >= jf.date && iso <= (jf.dateFin || jf.date))
  }

  function changerMois(delta) {
    setCursor(new Date(year, month + delta, 1))
  }

  const prochainFerie = useMemo(() => {
    const today = toISO(new Date())
    return joursFeries
      .filter((jf) => (jf.dateFin || jf.date) >= today)
      .sort((a, b) => new Date(a.date) - new Date(b.date))[0]
  }, [joursFeries])

  // Légende : un employé = une couleur (uniquement en vue équipe)
  const employesEnConge = useMemo(() => {
    if (!vueEquipe) return []
    const map = new Map()
    demandes.forEach((d) => {
      if (d.employe && !map.has(d.employe.id)) map.set(d.employe.id, d.employe)
    })
    return [...map.values()]
  }, [demandes, vueEquipe])

  return (
    <div className="space-y-4">
      {prochainFerie && (
        <Card className="flex items-center gap-3 border-gold-100 bg-gold-50/60 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-100 text-gold-600">
            <PartyPopper size={16} />
          </span>
          <p className="text-sm text-ink">
            Prochain jour férié : <span className="font-medium">{prochainFerie.libelle}</span>
            {' '}— {formatDateFr(prochainFerie.date)}
            {prochainFerie.dateFin && ` au ${formatDateFr(prochainFerie.dateFin)}`}
          </p>
        </Card>
      )}

      {vueEquipe && employesEnConge.length > 0 && (
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <span className="text-xs font-medium text-ink-soft">Légende :</span>
          {employesEnConge.map((e) => {
            const c = couleurPour(e.id)
            return (
              <span key={e.id} className="flex items-center gap-1.5 text-xs text-ink">
                <span className={`h-2.5 w-2.5 rounded-full ${c.bg}`} />
                {e.prenom} {e.nom}
              </span>
            )
          })}
        </Card>
      )}

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => changerMois(-1)} className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark">
              <ChevronLeft size={16} />
            </button>
            <p className="w-44 text-center font-display text-lg text-ink">{moisLabel[month]} {year}</p>
            <button onClick={() => changerMois(1)} className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark">
              <ChevronRight size={16} />
            </button>
          </div>
          {!vueEquipe && (
            <div className="flex flex-wrap gap-4 text-xs text-ink-soft">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-majorelle-500" /> Mon congé</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-crimson-400" /> Jour férié</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-ink-soft">
          {jours.map((j) => <div key={j}>{j}</div>)}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-2">
          {loading && (
            <div className="col-span-7 py-10 text-center text-sm text-ink-soft">Chargement...</div>
          )}
          {!loading && cells.map((date, i) => {
            if (!date) return <div key={`empty-${i}`} />
            const congesJour = congesDuJour(date)
            const ferie = ferieDuJour(date)
            const isWeekend = date.getDay() === 0 || date.getDay() === 6

            let borderClass = 'border-cream-dark'
            if (ferie) borderClass = 'border-crimson-200 bg-red-50'
            else if (congesJour.length > 0 && !vueEquipe) borderClass = 'border-majorelle-300 bg-majorelle-50'
            else if (isWeekend) borderClass = 'border-cream-dark bg-cream/60'

            const AFFICHER_MAX = 2

            return (
              <div
                key={toISO(date)}
                className={`flex min-h-16 flex-col items-start justify-start gap-0.5 rounded-lg border p-1.5 text-xs ${borderClass}`}
              >
                <span className="text-ink-soft">{date.getDate()}</span>

                {ferie && (
                  <span className="w-full truncate rounded bg-crimson-500 px-1 py-0.5 text-[10px] text-white">
                    {ferie.libelle}
                  </span>
                )}

                {!vueEquipe && !ferie && congesJour.length > 0 && (
                  <span className="w-full truncate rounded bg-majorelle-500 px-1 py-0.5 text-[10px] text-white">
                    Congé
                  </span>
                )}

                {vueEquipe && congesJour.slice(0, AFFICHER_MAX).map((d) => {
                  const c = couleurPour(d.employe?.id ?? 0)
                  return (
                    <span
                      key={d.id}
                      title={`${d.employe?.prenom} ${d.employe?.nom} — ${d.typeConge?.libelle || 'Congé'}`}
                      className={`w-full truncate rounded px-1 py-0.5 text-[10px] text-white ${c.bg}`}
                    >
                      {d.employe?.prenom} {d.employe?.nom?.charAt(0)}.
                    </span>
                  )
                })}
                {vueEquipe && congesJour.length > AFFICHER_MAX && (
                  <span className="text-[10px] text-ink-soft">+{congesJour.length - AFFICHER_MAX} autre(s)</span>
                )}
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
