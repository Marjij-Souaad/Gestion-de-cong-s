import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Phone, KeyRound, Lock, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { Field, Input } from '@/components/ui/Field'
import GsmLogo from '@/components/ui/GsmLogo'
import { api } from '@/utils/api'

// Processus complet "Mot de passe oublié" en 3 étapes :
// 1) L'utilisateur saisit son email ou son téléphone -> un code de vérification
//    lui est envoyé (email et/ou SMS, selon la logique métier du backend).
// 2) L'utilisateur saisit le code reçu -> vérification côté serveur.
// 3) L'utilisateur choisit un nouveau mot de passe -> mise à jour sécurisée du compte.
export default function ForgotPasswordPage() {
  const [etape, setEtape] = useState(1)
  const [mode, setMode] = useState('email')
  const [identifiant, setIdentifiant] = useState('')
  const [code, setCode] = useState('')
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [succes, setSucces] = useState(false)
  const navigate = useNavigate()

  async function handleDemande(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.demanderReinitialisation(identifiant)
      setEtape(2)
    } catch (err) {
      setError(err.message || "Impossible d'envoyer le code de vérification.")
    } finally {
      setLoading(false)
    }
  }

  async function handleVerification(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.verifierCodeReinitialisation(identifiant, code)
      setEtape(3)
    } catch (err) {
      setError(err.message || 'Code invalide ou expiré.')
    } finally {
      setLoading(false)
    }
  }

  async function handleReinitialisation(e) {
    e.preventDefault()
    setError('')
    if (nouveauMotDePasse.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (nouveauMotDePasse !== confirmation) {
      setError('Les deux mots de passe ne correspondent pas.')
      return
    }
    setLoading(true)
    try {
      await api.reinitialiserMotDePasse(identifiant, code, nouveauMotDePasse)
      setSucces(true)
      setTimeout(() => navigate('/connexion'), 2500)
    } catch (err) {
      setError(err.message || 'Erreur lors de la réinitialisation du mot de passe.')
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

        <h2 className="font-display text-2xl text-ink">Mot de passe oublié</h2>
        <p className="mb-6 text-sm text-ink-soft">
          {etape === 1 && 'Indiquez votre email ou votre téléphone pour recevoir un code de vérification.'}
          {etape === 2 && `Un code vous a été envoyé. Saisissez-le ci-dessous.`}
          {etape === 3 && 'Choisissez votre nouveau mot de passe.'}
        </p>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-crimson-500">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {succes ? (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <CheckCircle2 className="text-emerald-500" size={32} />
            <p className="text-sm text-ink">Votre mot de passe a été réinitialisé avec succès.</p>
            <p className="text-xs text-ink-soft">Redirection vers la connexion...</p>
          </div>
        ) : (
          <>
            {etape === 1 && (
              <form onSubmit={handleDemande} className="space-y-4">
                <div className="mb-1 grid grid-cols-2 gap-1 rounded-xl bg-cream-dark/60 p-1">
                  <button
                    type="button"
                    onClick={() => { setMode('email'); setIdentifiant('') }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors ${mode === 'email' ? 'bg-white text-majorelle-600 shadow-sm' : 'text-ink-soft hover:text-ink'}`}
                  >
                    <Mail size={14} /> Email
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('telephone'); setIdentifiant('') }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors ${mode === 'telephone' ? 'bg-white text-majorelle-600 shadow-sm' : 'text-ink-soft hover:text-ink'}`}
                  >
                    <Phone size={14} /> Téléphone
                  </button>
                </div>

                <Field label={mode === 'email' ? 'Adresse email' : 'Numéro de téléphone'}>
                  <div className="relative">
                    {mode === 'email'
                      ? <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                      : <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60" />}
                    <Input
                      type={mode === 'email' ? 'email' : 'tel'}
                      placeholder={mode === 'email' ? 'nom@wilaya.ma' : '06 XX XX XX XX'}
                      className="pl-9"
                      value={identifiant}
                      onChange={(e) => setIdentifiant(e.target.value)}
                      required
                    />
                  </div>
                </Field>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Envoi en cours...' : 'Recevoir le code'}
                </Button>
              </form>
            )}

            {etape === 2 && (
              <form onSubmit={handleVerification} className="space-y-4">
                <Field label="Code de vérification">
                  <div className="relative">
                    <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                    <Input
                      inputMode="numeric"
                      placeholder="XXXXXX"
                      className="pl-9 tracking-[0.3em]"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      required
                    />
                  </div>
                </Field>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Vérification...' : 'Vérifier le code'}
                </Button>
                <button
                  type="button"
                  onClick={() => setEtape(1)}
                  className="flex w-full items-center justify-center gap-1.5 text-sm text-ink-soft hover:text-ink"
                >
                  <ArrowLeft size={14} /> Modifier l'identifiant
                </button>
              </form>
            )}

            {etape === 3 && (
              <form onSubmit={handleReinitialisation} className="space-y-4">
                <Field label="Nouveau mot de passe">
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                    <Input type="password" className="pl-9" value={nouveauMotDePasse} onChange={(e) => setNouveauMotDePasse(e.target.value)} required minLength={8} />
                  </div>
                </Field>
                <Field label="Confirmer le mot de passe">
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                    <Input type="password" className="pl-9" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required minLength={8} />
                  </div>
                </Field>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Enregistrement...' : 'Réinitialiser le mot de passe'}
                </Button>
              </form>
            )}
          </>
        )}

        <p className="mt-6 text-center text-sm text-ink-soft">
          <Link to="/connexion" className="font-medium text-majorelle-500 hover:underline">← Retour à la connexion</Link>
        </p>
      </Card>
    </div>
  )
}
