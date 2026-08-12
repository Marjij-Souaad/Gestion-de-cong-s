// Le backend expose le statut d'une demande sous forme d'enum Java
// (BROUILLON, EN_ATTENTE_CHEF, EN_ATTENTE_RH, APPROUVEE, REFUSEE, ANNULEE).
// Ce fichier centralise la traduction en libellés/couleurs pour l'affichage.

import { formatDateFr } from './dateUtils'

export const statutLabel = {
  BROUILLON: 'Brouillon',
  EN_ATTENTE_CHEF: 'En attente (chef)',
  EN_ATTENTE_RH: 'En attente (RH)',
  APPROUVEE: 'Approuvée',
  REFUSEE: 'Refusée',
  ANNULEE: 'Annulée',
}

export const statutBadgeStyle = {
  BROUILLON: 'bg-cream-dark text-ink-soft border-cream-dark',
  EN_ATTENTE_CHEF: 'bg-gold-50 text-gold-600 border-gold-100',
  EN_ATTENTE_RH: 'bg-gold-50 text-gold-600 border-gold-100',
  APPROUVEE: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  REFUSEE: 'bg-red-50 text-crimson-500 border-red-100',
  ANNULEE: 'bg-cream-dark text-ink-soft border-cream-dark',
}

export function isEnAttente(statut) {
  return statut === 'EN_ATTENTE_CHEF' || statut === 'EN_ATTENTE_RH'
}

export function formatDate(iso) {
  if (!iso) return '—'
  // formatDateFr() parse "YYYY-MM-DD" via ses composantes locales : pas de
  // décalage d'un jour lié au fuseau horaire (contrairement à `new Date(iso)`).
  return formatDateFr(iso, { mois: '2-digit' })
}

export function nomComplet(employe) {
  if (!employe) return '—'
  return `${employe.prenom || ''} ${employe.nom || ''}`.trim()
}

export function serviceNom(employe) {
  return employe?.service?.nom || '—'
}
