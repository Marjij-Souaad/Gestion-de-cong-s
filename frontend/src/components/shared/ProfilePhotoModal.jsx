import { useRef, useState } from 'react'
import { X, Upload, Trash2, AlertCircle } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import { useProfile } from '@/context/ProfileContext'

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png']
const MAX_SIZE_MB = 5

export default function ProfilePhotoModal({ user, onClose }) {
  const { photoUrl, savePhoto, removePhoto } = useProfile()
  const [preview, setPreview] = useState(photoUrl)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Formats acceptés : JPG, JPEG ou PNG uniquement.')
      return
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`L'image ne doit pas dépasser ${MAX_SIZE_MB} Mo.`)
      return
    }

    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)
    reader.readAsDataURL(file)
  }

  function handleSave() {
    // Côté backend réel : envoyer le fichier à /profil/photo (multipart),
    // puis appeler savePhoto(urlRenvoyeeParLeServeur).
    if (preview) savePhoto(preview)
    onClose()
  }

  function handleRemove() {
    removePhoto()
    setPreview(null)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-cream-dark bg-white shadow-[0_24px_60px_-20px_rgba(30,35,51,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-cream-dark px-5 py-3.5">
          <p className="font-display text-base text-ink">Photo de profil</p>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-soft hover:bg-cream-dark" aria-label="Fermer">
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 px-6 py-6">
          <Avatar photoUrl={preview} prenom={user.prenom} nom={user.nom} size="xl" />

          {error && (
            <div className="flex w-full items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-crimson-500">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            className="hidden"
            onChange={handleFile}
          />

          <div className="flex w-full gap-2">
            <Button variant="outline" className="flex-1" onClick={() => fileInputRef.current?.click()}>
              <Upload size={15} /> Choisir une image
            </Button>
            {(preview || photoUrl) && (
              <button
                onClick={handleRemove}
                title="Supprimer la photo"
                className="flex items-center justify-center rounded-lg border border-cream-dark px-3 text-crimson-500 hover:bg-red-50"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>

          <p className="text-center text-xs text-ink-soft">
            Formats acceptés : JPG, JPEG, PNG — {MAX_SIZE_MB} Mo maximum.
            Sans photo, vos initiales ({user.prenom[0]}{user.nom[0]}) sont affichées automatiquement.
          </p>

          <Button className="w-full" onClick={handleSave} disabled={!preview}>
            Enregistrer
          </Button>
        </div>
      </div>
    </div>
  )
}
