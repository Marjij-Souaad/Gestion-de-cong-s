import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const ProfileContext = createContext(null)
const STORAGE_PREFIX = 'gsm_profile_photo_'

// Contexte dédié à la photo de profil de l'utilisateur CONNECTÉ.
//
// Important : la photo est stockée par identifiant d'utilisateur
// (`gsm_profile_photo_<userId>`), et non plus sous une seule clé globale. Ainsi,
// chaque Employé, Chef de service ou membre du RH conserve sa propre photo, et
// l'affichage s'adapte automatiquement à chaque connexion — y compris lorsque
// plusieurs comptes sont utilisés successivement sur le même navigateur.
//
// En attendant le branchement backend, la photo est stockée sous forme de data URL
// dans le localStorage. Côté backend réel, il suffira de remplacer
// `savePhoto`/`removePhoto` par des appels à `api.uploadPhotoProfil()` /
// `api.supprimerPhotoProfil()` et de stocker l'URL renvoyée par le serveur.
export function ProfileProvider({ children }) {
  const { user } = useAuth()
  const [photoUrl, setPhotoUrlState] = useState(null)

  // Recharge (ou réinitialise) la photo à chaque changement d'utilisateur connecté :
  // connexion, déconnexion, ou changement de compte sur le même appareil.
  useEffect(() => {
    if (!user?.id) {
      setPhotoUrlState(null)
      return
    }
    const saved = localStorage.getItem(STORAGE_PREFIX + user.id)
    setPhotoUrlState(saved || null)
  }, [user?.id])

  function savePhoto(dataUrl) {
    if (!user?.id) return
    localStorage.setItem(STORAGE_PREFIX + user.id, dataUrl)
    setPhotoUrlState(dataUrl)
  }

  function removePhoto() {
    if (!user?.id) return
    localStorage.removeItem(STORAGE_PREFIX + user.id)
    setPhotoUrlState(null)
  }

  return (
    <ProfileContext.Provider value={{ photoUrl, savePhoto, removePhoto }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const ctx = useContext(ProfileContext)
  if (!ctx) throw new Error('useProfile doit être utilisé dans <ProfileProvider>')
  return ctx
}
