const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

function getToken() {
  return localStorage.getItem('gsm_token')
}

async function request(path, { method = 'GET', body, headers, isForm = false } = {}) {
  const token = getToken()

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  })

  if (res.status === 401) {
    localStorage.removeItem('gsm_token')
    localStorage.removeItem('gsm_user')
    window.location.href = '/connexion'
    return null
  }

  if (!res.ok) {
    let message = `Erreur ${res.status}`
    try {
      const data = await res.clone().json()
      message = data.message || message
    } catch {
      const text = await res.text().catch(() => '')
      if (text) message = text
    }
    throw new Error(message)
  }

  const contentType = res.headers.get('content-type') || ''
  if (res.status === 204) return null
  return contentType.includes('application/json') ? res.json() : res.blob()
}

export const api = {
  // Auth — le backend Spring Boot accepte soit `email`, soit `telephone`, dans
  // le même endpoint /auth/login. On détecte le format de l'identifiant ici.
  login: (identifiant, motDePasse) => {
    const isEmail = identifiant.includes('@')
    return request('/auth/login', {
      method: 'POST',
      body: isEmail
        ? { email: identifiant, password: motDePasse }
        : { telephone: identifiant, password: motDePasse },
    })
  },
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: payload }),

  // Mot de passe oublié — flux en 3 étapes (voir pages/auth/ForgotPasswordPage.jsx) :
  // 1) l'utilisateur saisit son email ou téléphone -> un code est envoyé par email/SMS
  // 2) l'utilisateur saisit le code reçu -> vérification
  // 3) l'utilisateur choisit un nouveau mot de passe -> mise à jour sécurisée du compte
  demanderReinitialisation: (identifiant) => {
    const isEmail = identifiant.includes('@')
    return request('/auth/mot-de-passe-oublie', {
      method: 'POST',
      body: isEmail ? { email: identifiant } : { telephone: identifiant },
    })
  },
  verifierCodeReinitialisation: (identifiant, code) =>
    request('/auth/mot-de-passe-oublie/verifier', { method: 'POST', body: { identifiant, code } }),
  reinitialiserMotDePasse: (identifiant, code, nouveauMotDePasse) =>
    request('/auth/mot-de-passe-oublie/reinitialiser', {
      method: 'POST',
      body: { identifiant, code, nouveauMotDePasse },
    }),
  changerMotDePasse: (employeId, ancienMotDePasse, nouveauMotDePasse) =>
    request(`/employes/${employeId}/mot-de-passe`, {
      method: 'PUT',
      body: { ancienMotDePasse, nouveauMotDePasse },
    }),

  // Employés
  getEmployes: () => request('/employes'),
  getEmploye: (id) => request(`/employes/${id}`),
  getEmployesParService: (serviceId) => request(`/employes/service/${serviceId}`),
  getComptesEnAttenteParService: (serviceId) => request(`/employes/service/${serviceId}/en-attente`),
  getComptesEnAttente: () => request('/employes/en-attente'),
  approuverCompte: (id) => request(`/employes/${id}/approuver`, { method: 'PUT' }),
  refuserCompte: (id) => request(`/employes/${id}/refuser`, { method: 'PUT' }),
  updateEmploye: (id, payload) => request(`/employes/${id}`, { method: 'PUT', body: payload }),
  updateEmployeAdmin: (id, payload) => request(`/employes/${id}/admin`, { method: 'PUT', body: payload }),

  // Demandes de congé
  getDemandes: () => request('/demandes'),
  getDemandesParStatut: (statut) => request(`/demandes/statut/${statut}`),
  getDemandesEmploye: (employeId) => request(`/demandes/employe/${employeId}`),
  getDemandesService: (serviceId) => request(`/demandes/service/${serviceId}`),
  createDemande: (payload) => request('/demandes', { method: 'POST', body: payload }),
  // Nombre réel de jours ouvrés (week-ends + jours fériés exclus), calculé
  // côté serveur avec exactement la même règle que la création de la demande —
  // pour que l'aperçu affiché dans le formulaire ne diverge jamais du nombre
  // de jours effectivement enregistré.
  getJoursOuvres: (debut, fin) => request(`/demandes/jours-ouvres?debut=${debut}&fin=${fin}`),
  validerChef: (id, approuve, commentaire, acteurId) =>
    request(`/demandes/${id}/valider-chef`, { method: 'PUT', body: { approuve, commentaire, acteurId } }),
  validerRH: (id, approuve, commentaire, acteurId) =>
    request(`/demandes/${id}/valider-rh`, { method: 'PUT', body: { approuve, commentaire, acteurId } }),
  annulerDemande: (id, employeId) =>
    request(`/demandes/${id}/annuler`, { method: 'PUT', body: { employeId } }),
  uploadJustificatif: (demandeId, file) => {
    const form = new FormData()
    form.append('fichier', file)
    return request(`/fichiers/upload/${demandeId}`, { method: 'POST', body: form, isForm: true })
  },
  supprimerJustificatif: (demandeId) =>
    request(`/fichiers/supprimer/${demandeId}`, { method: 'DELETE' }),

  // Types de congé
  getTypesConge: () => request('/types-conge'),

  // Soldes
  getSolde: (employeId) => request(`/soldes/employe/${employeId}`),
  getHistoriqueSolde: (employeId) => request(`/soldes/employe/${employeId}/historique`),

  // Notifications
  getNotifications: (employeId) => request(`/notifications/${employeId}`),
  getNotificationsNonLues: (employeId) => request(`/notifications/${employeId}/non-lues`),
  marquerNotificationLue: (id) => request(`/notifications/${id}/lu`, { method: 'PUT' }),
  getNombreNonLues: (employeId) => request(`/notifications/${employeId}/count`),

  // Messages
  getMessagesRecus: (employeId) => request(`/messages/recus/${employeId}`),
  getMessagesEnvoyes: (employeId) => request(`/messages/envoyes/${employeId}`),
  getConversation: (id1, id2) => request(`/messages/conversation/${id1}/${id2}`),
  sendMessage: (expediteurId, destinataireId, contenu) =>
    request('/messages', { method: 'POST', body: { expediteurId, destinataireId, contenu } }),
  // Envoi d'un message avec une pièce jointe (PDF, image, Word, Excel...).
  // Le backend est censé, en plus de créer le message, enregistrer automatiquement
  // le fichier dans la rubrique "Documents" du destinataire ET de l'expéditeur.
  sendMessageWithAttachment: (expediteurId, destinataireId, contenu, file) => {
    const form = new FormData()
    form.append('expediteurId', expediteurId)
    form.append('destinataireId', destinataireId)
    form.append('contenu', contenu || '')
    form.append('fichier', file)
    return request('/messages/piece-jointe', { method: 'POST', body: form, isForm: true })
  },
  marquerMessageLu: (id) => request(`/messages/${id}/lu`, { method: 'PUT' }),
  getNombreMessagesNonLus: (employeId) => request(`/messages/non-lus/${employeId}`),

  // Documents — pièces jointes échangées dans la messagerie, centralisées par utilisateur.
  // Portée selon le rôle : l'Employé ne voit que ses propres échanges, le Chef voit son
  // service + le RH, le RH voit tout (filtrage additionnel fait aussi côté frontend).
  getMesDocuments: (employeId) => request(`/documents/employe/${employeId}`),
  getDocumentsService: (serviceId) => request(`/documents/service/${serviceId}`),
  getTousLesDocuments: () => request('/documents'),
  supprimerDocument: (id) => request(`/documents/${id}`, { method: 'DELETE' }),

  // Statistiques
  getStatsRH: () => request('/statistiques/rh'),
  getStatsChef: (serviceId) => request(`/statistiques/chef/${serviceId}`),

  // Jours fériés
  getJoursFeries: () => request('/jours-feries'),
  getJoursFeriesEntreDates: (debut, fin) => request(`/jours-feries/entre-dates?debut=${debut}&fin=${fin}`),
  ajouterJourFerie: (payload) => request('/jours-feries', { method: 'POST', body: payload }),
  mettreAJourDateJourFerie: (id, date, dateFin) =>
    request(`/jours-feries/${id}/date`, { method: 'PUT', body: { date, dateFin } }),
  desactiverJourFerie: (id) => request(`/jours-feries/${id}/desactiver`, { method: 'PUT' }),
  supprimerJourFerie: (id) => request(`/jours-feries/${id}`, { method: 'DELETE' }),
  genererJoursFeriesAnnee: (annee) => request(`/jours-feries/generer/${annee}`, { method: 'POST' }),

  // Historique
  getHistorique: (demandeId) => request(`/historique/demande/${demandeId}`),

  // Services
  getServices: () => request('/services'),
  getService: (id) => request(`/services/${id}`),
  createService: (payload) => request('/services', { method: 'POST', body: payload }),
  updateService: (id, payload) => request(`/services/${id}`, { method: 'PUT', body: payload }),
  supprimerService: (id) => request(`/services/${id}`, { method: 'DELETE' }),

  // Bureaux
  getOffices: () => request('/offices'),
  getOfficesParService: (serviceId) => request(`/offices/service/${serviceId}`),

  setToken: (token) => localStorage.setItem('gsm_token', token),
  clearToken: () => localStorage.removeItem('gsm_token'),
}
