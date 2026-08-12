// Données simulées — à remplacer par les appels API (Spring Boot / PostgreSQL)
// Structure alignée sur les classes UML : Utilisateur, Service, DemandeConge, TypeConge...

export const roleLabelAnnuaire = {
  employe: 'Employé',
  chef: 'Chef de service',
  rh: 'Ressources Humaines',
}

export const services = [
  { id: 1, nom: 'Informatique', chef: 'Nadia Bensaid' },
  { id: 2, nom: 'Comptabilité', chef: 'Youssef Amrani' },
  { id: 3, nom: 'Ressources Humaines', chef: 'Salma Idrissi' },
  { id: 4, nom: 'Affaires Générales', chef: 'Karim Tazi' },
]

export const typesConge = [
  { id: 1, nom: 'Congé annuel', justificatifRequis: false },
  { id: 2, nom: 'Congé exceptionnel', justificatifRequis: true },
  { id: 3, nom: 'Congé maladie', justificatifRequis: true },
  { id: 4, nom: 'Congé administratif', justificatifRequis: true },
]

export const currentUser = {
  id: 101,
  nom: 'El Idrissi',
  prenom: 'Ahmed',
  ppr: '4521098',
  cin: 'AB123456',
  telephone: '0661234567',
  email: 'ahmed.elidrissi@wilaya.ma',
  service: 'Informatique',
  poste: 'Développeur',
  grade: 'Technicien 2e grade',
  role: 'employe', // 'employe' | 'chef' | 'rh'
  soldeAnnuel: 22,
  soldeRestant: 15,
  statut: 'Actif',
}

export const demandes = [
  { id: 124, type: 'Congé annuel', dateDebut: '2026-06-12', dateFin: '2026-06-16', duree: 5, statut: 'En attente', motif: 'Besoin de repos et raisons personnelles.' },
  { id: 123, type: 'Congé annuel', dateDebut: '2026-05-10', dateFin: '2026-05-12', duree: 3, statut: 'Approuvée', motif: 'Voyage familial.' },
  { id: 122, type: 'Congé maladie', dateDebut: '2026-04-02', dateFin: '2026-04-04', duree: 3, statut: 'Approuvée', motif: 'Certificat médical joint.' },
  { id: 118, type: 'Congé annuel', dateDebut: '2026-02-01', dateFin: '2026-02-03', duree: 3, statut: 'Refusée', motif: 'Effectif insuffisant sur la période.' },
]

// type: 'demande' | 'validation' | 'refus' | 'message' | 'piece-jointe'
export const notifications = [
  { id: 1, type: 'demande', texte: 'Votre demande #124 a été envoyée au chef de service.', date: '2026-07-06T09:12:00', lu: false },
  { id: 2, type: 'validation', texte: 'Votre demande #123 a été approuvée par le RH.', date: '2026-07-01T14:30:00', lu: false },
  { id: 3, type: 'message', texte: 'Nouveau message de Salma Idrissi (RH).', date: '2026-06-20T08:40:00', lu: false },
  { id: 4, type: 'piece-jointe', texte: 'Une pièce jointe a été ajoutée à votre demande #122.', date: '2026-06-16T11:05:00', lu: true },
  { id: 5, type: 'refus', texte: 'Votre demande #118 a été refusée par le RH.', date: '2026-02-04T09:00:00', lu: true },
  { id: 6, type: 'retour', texte: 'Retour de congé demain — pensez à votre badge.', date: '2026-06-15T08:00:00', lu: true },
]

// Annuaire complet du personnel — utilisé par la recherche globale (RH / Chef / Employé)
// `photoUrl` est `null` par défaut : à remplacer par l'URL renvoyée par le backend
// (stockage sécurisé associé au compte) une fois la photo de profil implémentée côté serveur.
export const annuaireEmployes = [
  { id: 1, nom: 'Naciri', prenom: 'Youssef', service: 'Informatique', role: 'employe', poste: 'Développeur', email: 'y.naciri@wilaya.ma', photoUrl: null },
  { id: 2, nom: 'Ouazzani', prenom: 'Salma', service: 'Informatique', role: 'employe', poste: 'Analyste', email: 's.ouazzani@wilaya.ma', photoUrl: null },
  { id: 3, nom: 'Fassi', prenom: 'Karim', service: 'Informatique', role: 'employe', poste: 'Technicien réseau', email: 'k.fassi@wilaya.ma', photoUrl: null },
  { id: 101, nom: 'El Idrissi', prenom: 'Ahmed', service: 'Informatique', role: 'employe', poste: 'Développeur', email: 'ahmed.elidrissi@wilaya.ma', photoUrl: null },
  { id: 201, nom: 'Bensaid', prenom: 'Nadia', service: 'Informatique', role: 'chef', poste: 'Chef de service', email: 'n.bensaid@wilaya.ma', photoUrl: null },
  { id: 202, nom: 'Amrani', prenom: 'Youssef', service: 'Comptabilité', role: 'chef', poste: 'Chef de service', email: 'y.amrani@wilaya.ma', photoUrl: null },
  { id: 203, nom: 'Tazi', prenom: 'Karim', service: 'Affaires Générales', role: 'chef', poste: 'Chef de service', email: 'k.tazi@wilaya.ma', photoUrl: null },
  { id: 301, nom: 'Idrissi', prenom: 'Salma', service: 'Ressources Humaines', role: 'rh', poste: 'Responsable RH', email: 's.idrissi@wilaya.ma', photoUrl: null },
  { id: 302, nom: 'Bouzid', prenom: 'Meryem', service: 'Comptabilité', role: 'employe', poste: 'Comptable', email: 'm.bouzid@wilaya.ma', photoUrl: null },
  { id: 303, nom: 'Haddaoui', prenom: 'Omar', service: 'Affaires Générales', role: 'employe', poste: 'Agent administratif', email: 'o.haddaoui@wilaya.ma', photoUrl: null },
]

export const conversations = [
  { id: 1, employeId: 201, nom: 'Nadia Bensaid', prenom: 'Nadia', role: 'Chef de service', service: 'Informatique', dernierMessage: 'Votre demande est en cours d’étude.', heure: '10:32', nonLus: 2, photoUrl: null },
  { id: 2, employeId: 301, nom: 'Salma Idrissi', prenom: 'Salma', role: 'Ressources Humaines', service: 'Ressources Humaines', dernierMessage: 'Merci de joindre le justificatif.', heure: 'Hier', nonLus: 0, photoUrl: null },
  { id: 3, employeId: 1, nom: 'Youssef Naciri', prenom: 'Youssef', role: 'Employé', service: 'Informatique', dernierMessage: 'D’accord, je vous envoie ça demain.', heure: 'Lun', nonLus: 0, photoUrl: null },
  { id: 4, employeId: 302, nom: 'Meryem Bouzid', prenom: 'Meryem', role: 'Employé', service: 'Comptabilité', dernierMessage: 'Merci beaucoup !', heure: '28/06', nonLus: 1, photoUrl: null },
]

export const employesDisponibles = [
  { id: 1, nom: 'Youssef Naciri', service: 'Informatique', disponible: true },
  { id: 2, nom: 'Salma Ouazzani', service: 'Informatique', disponible: true },
  { id: 3, nom: 'Karim Fassi', service: 'Informatique', disponible: false },
]

export const demandesAValider = [
  { id: 130, employe: 'Youssef Naciri', service: 'Informatique', type: 'Congé annuel', dateDebut: '2026-07-14', dateFin: '2026-07-18', duree: 5, statut: 'En attente' },
  { id: 129, employe: 'Salma Ouazzani', service: 'Informatique', type: 'Congé exceptionnel', dateDebut: '2026-07-09', dateFin: '2026-07-10', duree: 2, statut: 'En attente' },
]

export const statsRH = {
  totalEmployes: 86,
  demandesEnCours: 12,
  approuvees: 214,
  refusees: 18,
  parService: [
    { service: 'Informatique', conges: 34 },
    { service: 'Comptabilité', conges: 28 },
    { service: 'RH', conges: 19 },
    { service: 'Affaires Générales', conges: 41 },
  ],
}
