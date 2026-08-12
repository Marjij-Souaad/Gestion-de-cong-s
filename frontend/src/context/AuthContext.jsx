import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '@/utils/api'
import { toRouteRole } from '@/utils/roles'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('gsm_token')
    const savedUser = localStorage.getItem('gsm_user')
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        setUser(null)
      }
    }
    setLoading(false)
  }, [])

  async function login(identifiant, motDePasse) {
    const data = await api.login(identifiant, motDePasse)
    api.setToken(data.token)
    const loggedUser = {
      id: data.id,
      token: data.token,
      role: data.role, // rôle backend brut : EMPLOYE | CHEF_SERVICE | RH | ADMIN
      routeRole: toRouteRole(data.role),
      nom: data.nom,
      prenom: data.prenom,
      email: data.email,
      matricule: data.matricule,
      grade: data.grade,
      telephone: data.telephone,
      // Le backend peut renvoyer soit un champ plat `bureau`, soit un objet
      // imbriqué `office: { id, nom }` (comme pour les autres endpoints
      // /employes). On gère les deux formats pour que le bureau s'affiche
      // toujours correctement sur la page Profil.
      bureau: data.bureau ?? data.office?.nom ?? '',
      officeId: data.officeId ?? data.office?.id ?? null,
      serviceId: data.serviceId ?? data.service?.id ?? null,
      serviceNom: data.serviceNom ?? data.service?.nom ?? '',
    }
    localStorage.setItem('gsm_user', JSON.stringify(loggedUser))
    setUser(loggedUser)
    return loggedUser
  }

  function logout() {
    api.clearToken()
    localStorage.removeItem('gsm_user')
    setUser(null)
  }

  // Met à jour localement les infos de l'utilisateur connecté (après modification
  // de profil), sans nouvelle connexion.
  function updateUser(partial) {
    setUser((prev) => {
      const next = { ...prev, ...partial }
      localStorage.setItem('gsm_user', JSON.stringify(next))
      return next
    })
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  return ctx
}
