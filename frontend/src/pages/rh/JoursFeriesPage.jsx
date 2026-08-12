import { useEffect, useState } from 'react'
import { Plus, Trash2, EyeOff, Calendar, RefreshCw, Pencil, X, Check, Users } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Field'
import { api } from '@/utils/api'
import { formatDate } from '@/utils/statut'
import { parseISODate, toISODate } from '@/utils/dateUtils'

const typeLabel = { NATIONAL: 'National', RELIGIEUX: 'Religieux' }
const typeStyle = {
  NATIONAL: 'bg-majorelle-50 text-majorelle-600 border-majorelle-100',
  RELIGIEUX: 'bg-gold-50 text-gold-600 border-gold-100',
}

export default function JoursFeriesPage() {
  const [jours, setJours] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editDate, setEditDate] = useState('')
  const [editDateFin, setEditDateFin] = useState('')

  // Présence/absence des employés pendant un jour férié (voir modale plus bas).
  const [presenceFor, setPresenceFor] = useState(null) // le jour férié affiché dans la modale
  const [employes, setEmployes] = useState([])
  const [demandes, setDemandes] = useState([])
  const [presenceLoading, setPresenceLoading] = useState(false)
  const [presenceError, setPresenceError] = useState('')

  function reload() {
    setLoading(true)
    api.getJoursFeries()
      .then((data) => setJours([...data].sort((a, b) => new Date(a.date) - new Date(b.date))))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(reload, [])

  // Un employé compte "Absent" pour ce jour férié s'il a une demande APPROUVEE
  // dont la période [dateDebut, dateFin] recouvre au moins un jour de la
  // période du férié (jf.date -> jf.dateFin || jf.date). Tous les autres
  // employés actifs sont "Présent" (comprendre : pas en congé ce jour-là,
  // donc normalement au travail si ce n'était pas férié).
  function ouvrirPresence(jf) {
    setPresenceFor(jf)
    setPresenceError('')
    setPresenceLoading(true)
    Promise.all([api.getEmployes(), api.getDemandes()])
      .then(([emps, dems]) => {
        setEmployes(emps || [])
        setDemandes(dems || [])
      })
      .catch((err) => setPresenceError(err.message))
      .finally(() => setPresenceLoading(false))
  }

  function fermerPresence() {
    setPresenceFor(null)
    setPresenceError('')
  }

  function listePresence() {
    if (!presenceFor) return { absents: [], presents: [] }
    const debutFerie = parseISODate(presenceFor.date)
    const finFerie = parseISODate(presenceFor.dateFin) || debutFerie
    const enConge = new Set()
    demandes
      .filter((d) => d.statut === 'APPROUVEE')
      .forEach((d) => {
        const dd = parseISODate(d.dateDebut)
        const df = parseISODate(d.dateFin)
        if (!dd || !df) return
        // Chevauchement de [dd, df] avec [debutFerie, finFerie].
        if (dd <= finFerie && df >= debutFerie && d.employe?.id) {
          enConge.add(d.employe.id)
        }
      })
    const actifs = employes.filter((e) => e.actif !== false)
    const absents = actifs.filter((e) => enConge.has(e.id))
    const presents = actifs.filter((e) => !enConge.has(e.id))
    return { absents, presents }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const form = e.target
    try {
      await api.ajouterJourFerie({
        date: form.date.value,
        dateFin: form.dateFin.value || null,
        libelle: form.libelle.value,
        type: form.type.value,
        recurrent: form.recurrent.checked,
      })
      setShowForm(false)
      form.reset()
      reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function desactiver(id) {
    if (!confirm('Désactiver ce jour férié ? Il ne sera plus exclu du calcul des congés.')) return
    try {
      await api.desactiverJourFerie(id)
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  async function supprimer(id) {
    if (!confirm('Supprimer définitivement ce jour férié ?')) return
    try {
      await api.supprimerJourFerie(id)
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  function commencerModification(jf) {
    setEditingId(jf.id)
    setEditDate(jf.date)
    setEditDateFin(jf.dateFin || '')
  }

  function annulerModification() {
    setEditingId(null)
    setEditDate('')
    setEditDateFin('')
  }

  async function confirmerModification(id) {
    try {
      await api.mettreAJourDateJourFerie(id, editDate, editDateFin || null)
      annulerModification()
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  async function genererAnneeSuivante() {
    const annee = new Date().getFullYear() + 1
    if (!confirm(`Générer les fêtes nationales récurrentes pour ${annee} ?`)) return
    try {
      const res = await api.genererJoursFeriesAnnee(annee)
      alert(res.message + ` (${res.nombre} créé(s))`)
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          Les fêtes nationales (dates fixes) sont exclues automatiquement du calcul des congés.
          Les fêtes religieuses doivent être ajoutées/mises à jour manuellement après l'annonce officielle.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={genererAnneeSuivante}>
            <RefreshCw size={15} /> Générer année suivante
          </Button>
          <Button onClick={() => setShowForm((s) => !s)}>
            <Plus size={15} /> Ajouter un jour férié
          </Button>
        </div>
      </div>

      {error && <p className="text-sm text-crimson-500">{error}</p>}

      {showForm && (
        <Card className="p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Libellé">
                <Input name="libelle" placeholder="Ex : Aïd Al-Adha" required />
              </Field>
              <Field label="Type">
                <Select name="type" defaultValue="NATIONAL">
                  <option value="NATIONAL">National</option>
                  <option value="RELIGIEUX">Religieux</option>
                </Select>
              </Field>
              <Field label="Date de début">
                <Input type="date" name="date" required />
              </Field>
              <Field label="Date de fin (si plusieurs jours)" hint="Laisser vide si un seul jour">
                <Input type="date" name="dateFin" />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" name="recurrent" className="h-4 w-4 rounded border-cream-dark" />
              Fête à date fixe, à recréer automatiquement chaque année (ex : 1er Mai) —
              à laisser décoché pour les fêtes religieuses
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream-dark/40 text-ink-soft">
            <tr>
              <th className="px-4 py-3 font-medium">Libellé</th>
              <th className="px-4 py-3 font-medium">Date(s)</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Récurrent</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-ink-soft">Chargement...</td></tr>
            )}
            {!loading && jours.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-ink-soft">Aucun jour férié enregistré.</td></tr>
            )}
            {jours.map((jf) => (
              <tr key={jf.id} className={`border-t border-cream-dark ${!jf.actif ? 'opacity-50' : ''}`}>
                <td className="flex items-center gap-2 px-4 py-3 font-medium text-ink">
                  <Calendar size={14} className="text-ink-soft" /> {jf.libelle}
                </td>
                <td className="px-4 py-3">
                  {editingId === jf.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="rounded-lg border border-cream-dark px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-majorelle-100"
                      />
                      <span className="text-ink-soft">→</span>
                      <input
                        type="date"
                        value={editDateFin}
                        onChange={(e) => setEditDateFin(e.target.value)}
                        placeholder="Facultatif"
                        className="rounded-lg border border-cream-dark px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-majorelle-100"
                      />
                    </div>
                  ) : (
                    <>{formatDate(jf.date)}{jf.dateFin ? ` → ${formatDate(jf.dateFin)}` : ''}</>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${typeStyle[jf.type]}`}>
                    {typeLabel[jf.type]}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-soft">{jf.recurrent ? 'Oui' : 'Non'}</td>
                <td className="px-4 py-3 text-ink-soft">{jf.actif ? 'Actif' : 'Désactivé'}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    {editingId === jf.id ? (
                      <>
                        <button onClick={() => confirmerModification(jf.id)} title="Valider" className="rounded-lg p-1.5 text-ink-soft hover:bg-emerald-50 hover:text-emerald-600">
                          <Check size={15} />
                        </button>
                        <button onClick={annulerModification} title="Annuler" className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark">
                          <X size={15} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => ouvrirPresence(jf)} title="Voir présents / absents ce jour" className="rounded-lg p-1.5 text-ink-soft hover:bg-emerald-50 hover:text-emerald-600">
                          <Users size={15} />
                        </button>
                        <button onClick={() => commencerModification(jf)} title="Modifier la date (après annonce officielle)" className="rounded-lg p-1.5 text-ink-soft hover:bg-majorelle-50 hover:text-majorelle-600">
                          <Pencil size={15} />
                        </button>
                        {jf.actif && (
                          <button onClick={() => desactiver(jf.id)} title="Désactiver" className="rounded-lg p-1.5 text-ink-soft hover:bg-gold-50 hover:text-gold-600">
                            <EyeOff size={15} />
                          </button>
                        )}
                        <button onClick={() => supprimer(jf.id)} title="Supprimer" className="rounded-lg p-1.5 text-ink-soft hover:bg-red-50 hover:text-crimson-500">
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {presenceFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={fermerPresence}>
          <Card className="max-h-[85vh] w-full max-w-lg overflow-hidden p-0" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-cream-dark px-5 py-4">
              <div>
                <h3 className="font-medium text-ink">{presenceFor.libelle}</h3>
                <p className="text-xs text-ink-soft">
                  {formatDate(presenceFor.date)}{presenceFor.dateFin ? ` → ${formatDate(presenceFor.dateFin)}` : ''}
                </p>
              </div>
              <button onClick={fermerPresence} className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark">
                <X size={16} />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto px-5 py-4">
              {presenceLoading && <p className="py-6 text-center text-sm text-ink-soft">Chargement...</p>}
              {presenceError && <p className="py-6 text-center text-sm text-crimson-500">{presenceError}</p>}

              {!presenceLoading && !presenceError && (() => {
                const { absents, presents } = listePresence()
                return (
                  <div className="space-y-5">
                    <p className="text-xs text-ink-soft">
                      Un jour férié est chômé pour tout le monde : cette liste sert uniquement à
                      distinguer les employés qui ont, en plus, un congé approuvé qui couvre ce
                      jour (« Absent ») des autres (« Présent » — c'est-à-dire pas en congé).
                    </p>

                    <div>
                      <div className="mb-2 flex items-center gap-2 text-sm font-medium text-crimson-500">
                        <span className="h-2 w-2 rounded-full bg-crimson-400" />
                        Absents — en congé ({absents.length})
                      </div>
                      {absents.length === 0 ? (
                        <p className="pl-4 text-sm text-ink-soft">Aucun employé en congé sur cette période.</p>
                      ) : (
                        <ul className="space-y-1.5">
                          {absents.map((e) => (
                            <li key={e.id} className="flex items-center justify-between rounded-lg bg-crimson-50/60 px-3 py-2 text-sm">
                              <span className="font-medium text-ink">{e.prenom} {e.nom}</span>
                              <span className="text-xs text-ink-soft">{e.service?.nom || ''}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div>
                      <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        Présents — pas en congé ({presents.length})
                      </div>
                      <ul className="space-y-1.5">
                        {presents.map((e) => (
                          <li key={e.id} className="flex items-center justify-between rounded-lg bg-emerald-50/60 px-3 py-2 text-sm">
                            <span className="font-medium text-ink">{e.prenom} {e.nom}</span>
                            <span className="text-xs text-ink-soft">{e.service?.nom || ''}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )
              })()}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
