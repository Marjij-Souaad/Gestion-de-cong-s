// Utilitaires de date centralisés.
//
// PROBLÈME CORRIGÉ :
// Le backend envoie les dates "pures" (LocalDate Java : dateDebut, dateFin,
// date d'un jour férié...) sous forme de chaîne "YYYY-MM-DD", sans heure ni
// fuseau horaire. Faire `new Date("2026-08-12")` fait passer JavaScript par
// un parsing UTC (minuit UTC). Dès que l'utilisateur se trouve dans un fuseau
// horaire dont le décalage est négatif par rapport à UTC (ou, selon l'heure,
// même pour certains décalages positifs une fois reformaté), l'affichage
// local (toLocaleDateString, getDate, getMonth...) peut alors retomber sur la
// VEILLE : c'est la source du décalage d'un jour signalé dans le calendrier,
// les congés, et les documents générés.
//
// RÈGLE À SUIVRE PARTOUT DANS LE FRONTEND :
// - Pour lire une date "YYYY-MM-DD" venant de l'API -> utiliser parseISODate().
// - Pour transformer un objet Date en "YYYY-MM-DD" à envoyer/comparer ->
//   utiliser toISODate() (jamais `date.toISOString().slice(0, 10)`, qui
//   convertit en UTC et peut décaler la date d'un jour).

/**
 * Parse une chaîne "YYYY-MM-DD" (LocalDate backend) en objet Date local,
 * SANS passer par UTC, donc sans décalage de jour.
 */
export function parseISODate(dateStr) {
  if (!dateStr) return null
  // On ne garde que la partie date au cas où une valeur "YYYY-MM-DDTHH:mm:ss" arrive.
  const [datePart] = String(dateStr).split('T')
  const [y, m, d] = datePart.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

/**
 * Formate un objet Date en "YYYY-MM-DD" en utilisant les composantes LOCALES
 * (jamais toISOString(), qui convertit en UTC et peut décaler la date).
 */
export function toISODate(date) {
  if (!date) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Date du jour au format "YYYY-MM-DD", en heure LOCALE. */
export function todayISODate() {
  return toISODate(new Date())
}

export function isWeekend(date) {
  const day = date.getDay()
  return day === 0 || day === 6
}

// Noms des mois en arabe, orthographe marocaine (darija administrative),
// conformes à l'usage des documents officiels marocains :
// جانفي/يناير, فبراير, مارس, أبريل, ماي, يونيو, يوليوز, غشت, شتنبر, أكتوبر, نونبر, دجنبر
export const MOIS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو',
  'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر',
]

export const MOIS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]

export const JOURS_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

/**
 * Formate une date "YYYY-MM-DD" (ou un objet Date) en arabe, avec le nom du
 * mois écrit en lettres arabes (ex : "12 غشت 2026"), jamais en français et
 * jamais avec un décalage de jour.
 */
export function formatDateArabe(dateInput, { avecJour = false } = {}) {
  if (!dateInput) return ''
  const date = dateInput instanceof Date ? dateInput : parseISODate(dateInput)
  if (!date) return ''
  const jour = avecJour ? `${JOURS_AR[date.getDay()]} ` : ''
  return `${jour}${date.getDate()} ${MOIS_AR[date.getMonth()]} ${date.getFullYear()}`
}

/**
 * Formate une date "YYYY-MM-DD" en français ("12 août 2026"), en corrigeant
 * le décalage de fuseau horaire (utilise parseISODate plutôt que `new Date(str)`).
 * À utiliser pour l'affichage interne (calendrier, tableaux de bord...) qui
 * doit rester en français.
 */
export function formatDateFr(dateInput, { mois = 'long' } = {}) {
  if (!dateInput) return ''
  const date = dateInput instanceof Date ? dateInput : parseISODate(dateInput)
  if (!date) return ''
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: mois, year: 'numeric' })
}

/** Année d'une date "YYYY-MM-DD", sans décalage de fuseau horaire. */
export function anneeDe(dateInput) {
  if (!dateInput) return new Date().getFullYear()
  const date = dateInput instanceof Date ? dateInput : parseISODate(dateInput)
  return date ? date.getFullYear() : new Date().getFullYear()
}

/**
 * Accorde le nombre de jours en arabe selon les règles grammaticales
 * (1 = يوم واحد, 2 = يومين, 3 à 10 = "N أيام", 11+ = "N يوماً").
 * Utilisé dans les documents officiels pour éviter la formule fourre-tout
 * "N أيام أو يوماً" qui ne respecte aucune des règles d'accord.
 */
export function dureeJoursEnArabe(nbJours) {
  const n = Number(nbJours)
  if (!n || n <= 0) return ''
  if (n === 1) return 'يوم واحد'
  if (n === 2) return 'يومين'
  if (n >= 3 && n <= 10) return `${n} أيام`
  return `${n} يوماً`
}


export function moisDe(dateInput) {
  const date = dateInput instanceof Date ? dateInput : parseISODate(dateInput)
  return date ? date.getMonth() : null
}
