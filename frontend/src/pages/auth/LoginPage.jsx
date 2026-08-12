import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Phone, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { Field, Input } from '@/components/ui/Field'
import GsmLogo from '@/components/ui/GsmLogo'
import { useAuth } from '@/context/AuthContext'

const roleRoutes = { EMPLOYE: '/app/employe', CHEF_SERVICE: '/app/chef', RH: '/app/rh' }

export default function LoginPage() {
  const [mode, setMode] = useState('email') // 'email' | 'telephone'
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [telephone, setTelephone] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // Appelle POST {VITE_API_URL}/auth/login sur ton backend Spring Boot
      // L'identifiant envoyé est soit l'email, soit le numéro de téléphone, selon le mode choisi.
      const identifiant = mode === 'email' ? email : telephone
      const user = await login(identifiant, motDePasse)
      navigate(roleRoutes[user.role] || '/app/employe')
    } catch (err) {
      setError(err.message || 'Identifiants incorrects.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <Card className="w-full max-w-sm p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <GsmLogo size={44} />
          <p className="font-display text-lg leading-none text-ink mt-2">GSM</p>
          <p className="text-[10px] uppercase tracking-wide text-ink-soft">Gestion des services et des congés</p>
        </div>

        <h2 className="font-display text-2xl text-ink">Connexion</h2>
        <p className="mb-6 text-sm text-ink-soft">Accédez à votre espace</p>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-crimson-500">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {/* Sélecteur du mode de connexion */}
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-cream-dark/60 p-1">
          <button
            type="button"
            onClick={() => setMode('email')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors ${
              mode === 'email' ? 'bg-white text-majorelle-600 shadow-sm' : 'text-ink-soft hover:text-ink'
            }`}
          >
            <Mail size={14} /> Email
          </button>
          <button
            type="button"
            onClick={() => setMode('telephone')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors ${
              mode === 'telephone' ? 'bg-white text-majorelle-600 shadow-sm' : 'text-ink-soft hover:text-ink'
            }`}
          >
            <Phone size={14} /> Téléphone
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'email' ? (
            <Field label="Adresse email">
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                <Input
                  type="email"
                  placeholder="nom@wilaya.ma"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </Field>
          ) : (
            <Field label="Numéro de téléphone">
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                <Input
                  type="tel"
                  placeholder="06 XX XX XX XX"
                  className="pl-9"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  required
                />
              </div>
            </Field>
          )}

          <Field label="Mot de passe">
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className="pl-9 pr-9"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft/60"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-ink-soft">
              <input type="checkbox" className="rounded border-cream-dark" />
              Se souvenir de moi
            </label>
            <Link to="/mot-de-passe-oublie" className="font-medium text-majorelle-500 hover:underline">Mot de passe oublié ?</Link>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft">
          Vous n’avez pas de compte ?{' '}
          <Link to="/inscription" className="font-medium text-gold-600 hover:underline">Demander un compte</Link>
        </p>
      </Card>
    </div>
  )
}
