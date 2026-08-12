import { useEffect, useState } from 'react'
import { ImagePlus, Trash2, Mail, Phone, Building2, BadgeCheck, Pencil, Check, X } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import { Field, Input, Select } from '@/components/ui/Field'
import ProfilePhotoModal from '@/components/shared/ProfilePhotoModal'
import { useAuth } from '@/context/AuthContext'
import { roleLabel } from '@/data/navigation'
import { useProfile } from '@/context/ProfileContext'
import { api } from '@/utils/api'

export default function ProfilPage() {
  const { user, updateUser } = useAuth()
  const { photoUrl, removePhoto } = useProfile()
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [offices, setOffices] = useState([])

  const [telephone, setTelephone] = useState(user.telephone || '')
  const [officeId, setOfficeId] = useState(user.officeId || '')

  useEffect(() => {
    if (user.serviceId) {
      api.getOfficesParService(user.serviceId).then(setOffices).catch(() => setOffices([]))
    }
  }, [user.serviceId])

  function commencerEdition() {
    setTelephone(user.telephone || '')
    setOfficeId(user.officeId || '')
    setError('')
    setEditing(true)
  }

  async function enregistrer() {
    setSaving(true)
    setError('')
    try {
      const updated = await api.updateEmploye(user.id, {
        telephone,
        officeId: officeId || null,
      })
      updateUser({
        telephone: updated.telephone,
        officeId: updated.office?.id ?? null,
        bureau: updated.office?.nom ?? '',
      })
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-6">
          <Avatar photoUrl={photoUrl} prenom={user.prenom} nom={user.nom} size="xl" />

          <div className="flex-1">
            <p className="font-display text-2xl text-ink">{user.prenom} {user.nom}</p>
            <p className="text-sm text-ink-soft">{roleLabel[user.routeRole]} · {user.serviceNom}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setShowPhotoModal(true)}>
                <ImagePlus size={15} /> {photoUrl ? 'Changer la photo' : 'Ajouter une photo'}
              </Button>
              {photoUrl && (
                <Button variant="outline" onClick={removePhoto}>
                  <Trash2 size={15} /> Supprimer la photo
                </Button>
              )}
            </div>
            <p className="mt-2 text-xs text-ink-soft">
              Formats acceptés : JPG, JPEG, PNG. Sans photo, vos initiales sont affichées automatiquement,
              partout où votre identité apparaît dans l'application.
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-lg text-ink">Informations personnelles</p>
          {!editing ? (
            <Button variant="outline" onClick={commencerEdition}>
              <Pencil size={15} /> Modifier
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setEditing(false)}>
                <X size={15} /> Annuler
              </Button>
              <Button onClick={enregistrer} disabled={saving}>
                <Check size={15} /> {saving ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </div>
          )}
        </div>

        {error && <p className="mb-3 text-sm text-crimson-500">{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <InfoRow icon={Mail} label="Email" value={user.email} />

          {editing ? (
            <Field label="Téléphone">
              <Input value={telephone} onChange={(e) => setTelephone(e.target.value)} />
            </Field>
          ) : (
            <InfoRow icon={Phone} label="Téléphone" value={user.telephone} />
          )}

          <InfoRow icon={Building2} label="Service" value={user.serviceNom} />
          <InfoRow icon={BadgeCheck} label="Matricule" value={user.matricule} />

          {editing ? (
            <Field label="Bureau">
              <Select value={officeId} onChange={(e) => setOfficeId(e.target.value)}>
                <option value="">Aucun</option>
                {offices.map((o) => (
                  <option key={o.id} value={o.id}>{o.nom}</option>
                ))}
              </Select>
            </Field>
          ) : (
            <InfoRow icon={Building2} label="Bureau" value={user.bureau} />
          )}
        </div>

        <p className="mt-4 text-xs text-ink-soft">
          Le nom, prénom, email, matricule, service et rôle ne peuvent pas être modifiés ici —
          contactez le RH si l'une de ces informations est incorrecte.
        </p>
      </Card>

      {showPhotoModal && <ProfilePhotoModal user={user} onClose={() => setShowPhotoModal(false)} />}
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-cream-dark px-4 py-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-majorelle-50 text-majorelle-600">
        <Icon size={16} />
      </span>
      <div>
        <p className="text-xs text-ink-soft">{label}</p>
        <p className="text-sm font-medium text-ink">{value || '—'}</p>
      </div>
    </div>
  )
}
