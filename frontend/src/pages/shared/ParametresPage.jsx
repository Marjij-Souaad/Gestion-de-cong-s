import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, Bell, ShieldCheck, Building2, PartyPopper, Users, Check, AlertCircle } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { useAuth } from '@/context/AuthContext'
import { roleLabel } from '@/data/navigation'
import { api } from '@/utils/api'

export default function ParametresPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-5">
      <Card className="p-6">
        <p className="mb-1 font-display text-lg text-ink">Informations du compte</p>
        <p className="mb-4 text-sm text-ink-soft">
          Connecté en tant que <span className="font-medium text-ink">{user.prenom} {user.nom}</span> — {roleLabel[user.routeRole]}
          {user.serviceNom ? ` · ${user.serviceNom}` : ''}
        </p>
        <Link to={`/app/${user.routeRole}/profil`} className="text-sm font-medium text-majorelle-500 hover:underline">
          Modifier mes informations personnelles →
        </Link>
      </Card>

      <PasswordCard userId={user.id} />

      <NotificationPreferencesCard />

      {user.routeRole === 'chef' && (
        <Card className="p-6">
          <p className="mb-1 flex items-center gap-2 font-display text-lg text-ink"><Building2 size={18} /> Mon service</p>
          <p className="mb-4 text-sm text-ink-soft">Gérez les membres et les comptes en attente de votre service.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/app/chef/service"><Button variant="outline">Voir mon service</Button></Link>
            <Link to="/app/chef/comptes-attente"><Button variant="outline">Comptes en attente</Button></Link>
          </div>
        </Card>
      )}

      {user.routeRole === 'rh' && (
        <Card className="p-6">
          <p className="mb-1 flex items-center gap-2 font-display text-lg text-ink"><ShieldCheck size={18} /> Paramètres RH</p>
          <p className="mb-4 text-sm text-ink-soft">Options réservées au rôle Ressources Humaines.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/app/rh/services"><Button variant="outline"><Building2 size={15} /> Gestion des services</Button></Link>
            <Link to="/app/rh/employes"><Button variant="outline"><Users size={15} /> Gestion des employés</Button></Link>
            <Link to="/app/rh/jours-feries"><Button variant="outline"><PartyPopper size={15} /> Jours fériés</Button></Link>
          </div>
        </Card>
      )}
    </div>
  )
}

function PasswordCard({ userId }) {
  const [ancien, setAncien] = useState('')
  const [nouveau, setNouveau] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess(false)
    if (nouveau.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (nouveau !== confirmation) {
      setError('La confirmation ne correspond pas au nouveau mot de passe.')
      return
    }
    setSaving(true)
    try {
      await api.changerMotDePasse(userId, ancien, nouveau)
      setSuccess(true)
      setAncien('')
      setNouveau('')
      setConfirmation('')
    } catch (err) {
      setError(err.message || 'Erreur lors du changement de mot de passe.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-6">
      <p className="mb-1 flex items-center gap-2 font-display text-lg text-ink"><KeyRound size={18} /> Mot de passe</p>
      <p className="mb-4 text-sm text-ink-soft">Modifiez régulièrement votre mot de passe pour sécuriser votre compte.</p>

      {error && (
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-crimson-500">
          <AlertCircle size={15} /> {error}
        </div>
      )}
      {success && (
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-600">
          <Check size={15} /> Mot de passe mis à jour avec succès.
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-3">
        <Field label="Mot de passe actuel">
          <Input type="password" value={ancien} onChange={(e) => setAncien(e.target.value)} required />
        </Field>
        <Field label="Nouveau mot de passe">
          <Input type="password" value={nouveau} onChange={(e) => setNouveau(e.target.value)} required minLength={8} />
        </Field>
        <Field label="Confirmer le nouveau mot de passe">
          <Input type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required minLength={8} />
        </Field>
        <div className="sm:col-span-3">
          <Button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Mettre à jour le mot de passe'}</Button>
        </div>
      </form>
    </Card>
  )
}

function NotificationPreferencesCard() {
  const STORAGE_KEY = 'gsm_notif_prefs'
  const [prefs, setPrefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { email: true, sms: true, app: true }
    } catch {
      return { email: true, sms: true, app: true }
    }
  })

  function toggle(key) {
    const next = { ...prefs, [key]: !prefs[key] }
    setPrefs(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  const options = [
    { key: 'app', label: 'Notifications dans l\u2019application' },
    { key: 'email', label: 'Notifications par email' },
    { key: 'sms', label: 'Notifications par SMS' },
  ]

  return (
    <Card className="p-6">
      <p className="mb-1 flex items-center gap-2 font-display text-lg text-ink"><Bell size={18} /> Préférences de notifications</p>
      <p className="mb-4 text-sm text-ink-soft">Choisissez comment vous souhaitez être informé des demandes, validations et messages.</p>
      <div className="space-y-3">
        {options.map((o) => (
          <label key={o.key} className="flex items-center justify-between rounded-xl border border-cream-dark px-4 py-3">
            <span className="text-sm text-ink">{o.label}</span>
            <input
              type="checkbox"
              checked={prefs[o.key]}
              onChange={() => toggle(o.key)}
              className="h-4 w-4 rounded border-cream-dark accent-majorelle-500"
            />
          </label>
        ))}
      </div>
    </Card>
  )
}
