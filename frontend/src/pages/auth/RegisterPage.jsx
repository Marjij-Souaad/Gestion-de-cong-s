import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Briefcase, Info } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { Field, Input, Select } from '@/components/ui/Field'
import GsmLogo from '@/components/ui/GsmLogo'
import { api } from '@/utils/api'

const roles = [
  { id: 'EMPLOYE', label: 'Employé' },
  { id: 'CHEF_SERVICE', label: 'Chef de service' },
  { id: 'RH', label: 'Responsable RH' },
]

export default function RegisterPage() {
  const [role, setRole] = useState('EMPLOYE')
  const [services, setServices] = useState([])
  const [serviceId, setServiceId] = useState('')
  const [offices, setOffices] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.getServices().then(setServices).catch(() => setServices([]))
  }, [])

  // Charge les bureaux du service choisi (vidé si aucun service sélectionné)
  useEffect(() => {
    if (!serviceId) {
      setOffices([])
      return
    }
    api.getOfficesParService(serviceId).then(setOffices).catch(() => setOffices([]))
  }, [serviceId])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const form = e.target
    try {
      await api.register({
        nom: form.nom.value,
        prenom: form.prenom.value,
        matricule: form.ppr.value,
        cin: form.cin.value,
        telephone: form.telephone.value,
        email: form.email.value,
        password: form.password.value,
        fonction: form.poste.value,
        officeId: form.office.value ? parseInt(form.office.value) : null,
        grade: form.grade.value,
        role: role,
        serviceId: parseInt(form.service.value),
      })
      setSuccess(true)
      setTimeout(() => navigate('/connexion'), 4000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
      <Card className="w-full max-w-2xl p-8">
        <div className="mb-6 flex items-center gap-2">
          <GsmLogo size={36} />
          <div>
            <p className="font-display text-lg leading-none text-ink">Inscription</p>
            <p className="text-sm text-ink-soft">Créez votre compte</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</div>
        )}
        {success && (
          <div className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-600">
            Votre demande de compte a été envoyée. Vous pourrez vous connecter dès qu'elle sera
            validée par votre chef de service. Redirection...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <User size={16} /> Informations personnelles
            </p>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nom"><Input name="nom" required /></Field>
              <Field label="Prénom"><Input name="prenom" required /></Field>
              <Field label="PPR (Matricule)"><Input name="ppr" required /></Field>
              <Field label="CIN"><Input name="cin" required /></Field>
              <Field label="Téléphone"><Input name="telephone" type="tel" required /></Field>
              <Field label="Email"><Input name="email" type="email" required /></Field>
              <Field label="Mot de passe"><Input name="password" type="password" required /></Field>
            </div>
          </div>

          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <Briefcase size={16} /> Informations professionnelles
            </p>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Service">
                <Select name="service" required value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                  <option value="" disabled>Choisir un service</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.nom}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Poste / Fonction"><Input name="poste" required /></Field>
              <Field label="Bureau" hint={!serviceId ? 'Choisissez un service d’abord' : undefined}>
                <Select name="office" defaultValue="" disabled={!serviceId}>
                  <option value="">Aucun</option>
                  {offices.map((o) => (
                    <option key={o.id} value={o.id}>{o.nom}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Grade"><Input name="grade" required /></Field>
              <Field label="Rôle">
                <Select value={role} onChange={(e) => setRole(e.target.value)}>
                  {roles.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </Select>
              </Field>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3">
              {roles.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => setRole(r.id)}
                  className={`rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                    role === r.id
                      ? 'border-majorelle-500 bg-majorelle-50 font-medium text-majorelle-600'
                      : 'border-cream-dark text-ink-soft hover:border-majorelle-300'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-majorelle-50 p-3 text-xs text-majorelle-600">
            <Info size={15} className="mt-0.5 shrink-0" />
            Remplissez tous les champs et soumettez votre demande d'inscription.
          </div>

          <Button type="submit" variant="gold" className="w-full" disabled={loading}>
            {loading ? 'Envoi...' : 'Envoyer ma demande de compte'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-soft">
          Déjà un compte ?{' '}
          <Link to="/connexion" className="font-medium text-majorelle-500 hover:underline">Se connecter</Link>
        </p>
      </Card>
    </div>
  )
}
