// Construit les "champs" attendus par chacun des 3 gabarits officiels
// (voir src/data/documentTemplates.js) à partir d'une demande de congé réelle et de
// l'employé concerné. Centralisé ici pour être réutilisé depuis les 3 espaces
// (Employé, Chef de service, RH), qui doivent tous pouvoir générer ces 3 documents.
//
// Ces documents sont destinés aux employés et doivent donc être intégralement
// en arabe, y compris les dates (mois écrits en lettres arabes, ex : "12 غشت
// 2026", jamais "12 août 2026"). Voir src/utils/dateUtils.js pour le détail
// du parsing sans décalage de fuseau horaire.

import { anneeDe, dureeJoursEnArabe, formatDateArabe as formatDateArabeUtil, todayISODate } from './dateUtils'
import { typeCongeEnArabe } from './arabicLabels'

function nomComplet(employe) {
  if (!employe) return ''
  // On privilégie le nom/prénom en arabe si le RH les a renseignés (voir
  // EmployesPage), pour un document intégralement en arabe. À défaut, on
  // retombe sur l'écriture latine plutôt que de laisser le champ vide.
  const prenom = employe.prenomAr || employe.prenom || ''
  const nom = employe.nomAr || employe.nom || ''
  return `${prenom} ${nom}`.trim()
}

function nomService(employe) {
  const service = employe?.service
  if (!service && !employe?.serviceNom) return ''
  return service?.nomAr || service?.nom || employe?.serviceNom || ''
}

function annee(dateIso) {
  if (!dateIso) return String(new Date().getFullYear())
  return String(anneeDe(dateIso))
}

// Ré-exporté depuis dateUtils : format arabe "12 غشت 2026", sans décalage de jour.
function formatDateArabe(dateIso) {
  return formatDateArabeUtil(dateIso)
}

// Type 1 — طلب الرخصة السنوية (Demande de congé annuel)
// Document formel de la demande elle-même : peut être généré dès la création de la
// demande par l'Employé, ou consulté/imprimé par le Chef et le RH lors du traitement.
export function buildChampsAnnuelle(demande, employe) {
  return {
    nom: nomComplet(employe),
    gradeAdministratif: employe?.grade || employe?.fonction || '',
    ppr: employe?.matricule || '',
    dateTitularisation: employe?.dateTitularisation ? formatDateArabe(employe.dateTitularisation) : '',
    unite: nomService(employe),
    annee: annee(demande?.dateDebut),
    dureeJours: dureeJoursEnArabe(demande?.nbJours),
    dateDebut: formatDateArabe(demande?.dateDebut),
  }
}

// Type 2 — إشعار بذهاب في رخصة (Avis de départ en congé)
// Généré une fois la demande APPROUVÉE, avant le départ effectif de l'agent.
export function buildChampsDepart(demande, employe) {
  return {
    mslaha: nomService(employe),
    nom: nomComplet(employe),
    gradeAdministratif: employe?.grade || employe?.fonction || '',
    // Le backend stocke typeConge.libelle en français (ex: "Congé annuel") ;
    // on traduit vers l'arabe pour ce document RTL destiné à l'employé —
    // voir utils/arabicLabels.js (aucune modification du backend/BDD).
    typeConge: typeCongeEnArabe(demande?.typeConge),
    dateDebut: formatDateArabe(demande?.dateDebut),
    dureeJours: dureeJoursEnArabe(demande?.nbJours),
    dateRetour: formatDateArabe(demande?.dateFin),
  }
}

// Type 3 — إشعار برجوع من رخصة (Avis de retour de congé)
// Constat officiel du retour de l'agent, généré une fois la période de congé écoulée.
export function buildChampsRetour(demande, employe, solde) {
  return {
    mslaha: nomService(employe),
    nom: nomComplet(employe),
    gradeAdministratif: employe?.grade || employe?.fonction || '',
    dateRetourEffectif: formatDateArabe(todayISODate()),
    dateDebutConge: formatDateArabe(demande?.dateDebut),
    dateFinConge: formatDateArabe(demande?.dateFin),
    refDecision: demande?.id ? `الطلب رقم ${demande.id}` : '',
    dateRefDecision: formatDateArabe(demande?.dateValidationRH || demande?.dateFin),
    joursRestants: dureeJoursEnArabe(solde?.soldeRestant),
  }
}

export const builders = {
  annuelle: buildChampsAnnuelle,
  depart: buildChampsDepart,
  retour: buildChampsRetour,
}
