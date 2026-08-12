import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadCloud, FileText, X, AlertCircle } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Stepper from '@/components/forms/Stepper'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { formatDate } from '@/utils/statut'
import { buildChampsAnnuelle } from '@/utils/documentGenerator'

const steps = ['Type de congé', 'Période & motif', 'Justificatif', 'Récapitulatif']

export default function NewDemandePage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [typesConge, setTypesConge] = useState([])
  const [collegues, setCollegues] = useState([])
  const [typeCongeId, setTypeCongeId] = useState('')
  const [dateDebut, setDateDebut] = useState('')
  const [dateFin, setDateFin] = useState('')
  const [motif, setMotif] = useState('')
  const [remplacantId, setRemplacantId] = useState('')
  const [file, setFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  // Nombre réel de jours ouvrés (week-ends + jours fériés exclus), calculé
  // par le backend avec exactement la même règle que la création de la
  // demande — évite tout écart entre l'aperçu affiché ici et le nombre de
  // jours réellement décompté à la validation.
  const [nbJoursReel, setNbJoursReel] = useState(null)
  const [calculEnCours, setCalculEnCours] = useState(false)

  useEffect(() => {
    api.getTypesConge().then((list) => setTypesConge(list.filter((t) => t.actif !== false))).catch(() => {})
    if (user.serviceId) {
      api.getEmployesParService(user.serviceId)
        .then((list) => setCollegues(list.filter((e) => e.id !== user.id)))
        .catch(() => {})
    }
  }, [user.serviceId, user.id])

  // Recalcule le nombre réel de jours ouvrés côté serveur à chaque changement
  // de période, plutôt que de compter les jours calendaires côté client (ce
  // qui incluait à tort les week-ends et jours fériés dans l'aperçu).
  useEffect(() => {
    if (!dateDebut || !dateFin || dateFin < dateDebut) {
      setNbJoursReel(null)
      return
    }
    let cancelled = false
    setCalculEnCours(true)
    api.getJoursOuvres(dateDebut, dateFin)
      .then((res) => { if (!cancelled) setNbJoursReel(res.nbJours) })
      .catch(() => { if (!cancelled) setNbJoursReel(null) })
      .finally(() => { if (!cancelled) setCalculEnCours(false) })
    return () => { cancelled = true }
  }, [dateDebut, dateFin])

  const typeConge = typesConge.find((t) => String(t.id) === String(typeCongeId))

  function handleFile(e) {
    setFile(e.target.files?.[0] || null)
  }

  async function handleSubmit() {
    setSubmitting(true)
    setError('')
    try {
      const demande = await api.createDemande({
        employeId: user.id,
        typeCongeId: Number(typeCongeId),
        dateDebut,
        dateFin,
        motif,
        remplacantId: remplacantId ? Number(remplacantId) : null,
      })
      if (file) {
        await api.uploadJustificatif(demande.id, file)
      }
      // La demande de congé annuel est le premier des 3 documents officiels
      // (voir data/documentTemplates.js) : on redirige directement vers son aperçu
      // imprimable, pré-rempli avec les informations de la demande qui vient d'être créée.
      const champs = buildChampsAnnuelle(
        { ...demande, dateDebut, dateFin, nbJours: demande.nbJours ?? nbJoursReel, typeConge },
        user
      )
      navigate('/app/employe/nouvelle-demande/apercu', { state: { templateId: 'annuelle', champs } })
    } catch (err) {
      setError(err.message || "Erreur lors de la création de la demande.")
    } finally {
      setSubmitting(false)
    }
  }

  const step1Valid = !!typeCongeId
  // Jours calendaires (fallback affiché uniquement pendant le chargement du
  // calcul serveur, ou si celui-ci échoue) — ne sert plus à la validation.
  const nbJoursCalendaires = dateDebut && dateFin && dateFin >= dateDebut
    ? Math.round((new Date(dateFin) - new Date(dateDebut)) / 86400000) + 1
    : 0
  // Jours réellement décomptés (week-ends + jours fériés exclus), identiques
  // à ce que le backend enregistrera pour la demande.
  const nbJoursAffiches = nbJoursReel ?? nbJoursCalendaires
  const dureeDepassee = !!(typeConge?.dureeMax && nbJoursReel != null && nbJoursReel > typeConge.dureeMax)
  const step2Valid = dateDebut && dateFin && motif.trim().length > 0 && dateFin >= dateDebut && !dureeDepassee
  const step3Valid = !typeConge?.justificatifObligatoire || !!file

  return (
    <div className="mx-auto max-w-3xl">
      <Card className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-soft">Nouvelle demande</p>
            <p className="font-display text-xl text-ink">{typeConge ? typeConge.libelle : 'Choisir un type de congé'}</p>
          </div>
          <Stepper steps={steps} current={step} />
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-crimson-500">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-ink">Quel type de congé souhaitez-vous demander ?</p>
            <div className="grid gap-3 md:grid-cols-2">
              {typesConge.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTypeCongeId(String(t.id))}
                  className={`flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition-colors ${
                    String(typeCongeId) === String(t.id)
                      ? 'border-majorelle-500 bg-majorelle-50'
                      : 'border-cream-dark hover:border-majorelle-300'
                  }`}
                >
                  <p className="text-sm font-semibold text-ink">{t.libelle}</p>
                  {t.justificatifObligatoire && (
                    <p className="text-xs text-gold-600">Justificatif obligatoire</p>
                  )}
                  {t.dureeMax && (
                    <p className="text-xs text-ink-soft">Durée maximale : {t.dureeMax} jours</p>
                  )}
                </button>
              ))}
              {typesConge.length === 0 && (
                <p className="text-sm text-ink-soft">Aucun type de congé disponible pour le moment.</p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <p className="text-sm font-semibold text-ink">Période et motif — {typeConge?.libelle}</p>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Date de début">
                <Input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} required />
              </Field>
              <Field label="Date de fin">
                <Input type="date" value={dateFin} min={dateDebut || undefined} onChange={(e) => setDateFin(e.target.value)} required />
              </Field>
              <Field label="Remplaçant (facultatif)">
                <Select value={remplacantId} onChange={(e) => setRemplacantId(e.target.value)}>
                  <option value="">Aucun</option>
                  {collegues.map((c) => (
                    <option key={c.id} value={c.id}>{c.prenom} {c.nom}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Motif" hint={`${motif.length}/250`}>
              <Textarea maxLength={250} value={motif} onChange={(e) => setMotif(e.target.value)} required />
            </Field>
            {dureeDepassee && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-crimson-500">
                <AlertCircle size={15} />
                La durée demandée ({nbJoursAffiches} jour(s) ouvré(s)) dépasse la durée maximale autorisée pour ce type de congé ({typeConge.dureeMax} jours).
              </div>
            )}
            {dateDebut && dateFin && dateFin >= dateDebut && !dureeDepassee && (
              <p className="text-xs text-ink-soft">
                {calculEnCours
                  ? 'Calcul du nombre de jours...'
                  : `Durée réelle : ${nbJoursAffiches} jour(s) ouvré(s) (week-ends et jours fériés exclus).`}
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-ink">
              Justificatif {typeConge?.justificatifObligatoire ? '(obligatoire)' : '(facultatif)'}
            </p>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-cream-dark p-8 text-center hover:border-majorelle-300">
              <UploadCloud className="text-majorelle-500" size={28} />
              <p className="text-sm text-ink-soft">Glissez votre fichier ici ou cliquez pour parcourir</p>
              <p className="text-xs text-ink-soft/70">Formats acceptés : PDF, PNG, JPG</p>
              <input type="file" className="hidden" onChange={handleFile} accept=".pdf,.png,.jpg,.jpeg" />
            </label>
            {file && (
              <div className="flex items-center justify-between rounded-lg border border-cream-dark px-3 py-2 text-sm">
                <span className="flex items-center gap-2 text-ink"><FileText size={15} className="text-majorelle-500" /> {file.name}</span>
                <button onClick={() => setFile(null)} className="text-ink-soft hover:text-crimson-500">
                  <X size={15} />
                </button>
              </div>
            )}
            {!file && typeConge?.justificatifObligatoire && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-crimson-500">
                <AlertCircle size={15} /> Un justificatif est obligatoire pour ce type de congé.
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3 text-sm">
            <p className="mb-2 text-sm font-semibold text-ink">Récapitulatif</p>
            <Row label="Type de congé" value={typeConge?.libelle} />
            <Row label="Date de début" value={formatDate(dateDebut)} />
            <Row label="Date de fin" value={formatDate(dateFin)} />
            <Row label="Nombre de jours (ouvrés)" value={`${nbJoursAffiches} jour(s)`} />
            <Row label="Motif" value={motif} />
            <Row label="Remplaçant" value={collegues.find((c) => String(c.id) === String(remplacantId)) ? `${collegues.find((c) => String(c.id) === String(remplacantId)).prenom} ${collegues.find((c) => String(c.id) === String(remplacantId)).nom}` : 'Aucun'} />
            <Row label="Justificatif" value={file ? file.name : 'Aucun'} />
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-cream-dark pt-5">
          <Button variant="ghost" onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}>
            {step > 1 ? 'Précédent' : 'Annuler'}
          </Button>
          {step < 4 ? (
            <Button
              onClick={() => setStep(step + 1)}
              disabled={(step === 1 && !step1Valid) || (step === 2 && !step2Valid) || (step === 3 && !step3Valid)}
            >
              Suivant
            </Button>
          ) : (
            <Button variant="success" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Envoi...' : 'Envoyer la demande'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-cream-dark/60 py-2">
      <span className="text-ink-soft">{label}</span>
      <span className="text-right font-medium text-ink">{value || '—'}</span>
    </div>
  )
}
