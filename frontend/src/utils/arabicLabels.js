// Traduction des libellés backend (stockés en français en base de données,
// voir TypeConge.libelle côté Spring Boot) vers l'arabe, uniquement pour les
// documents officiels destinés à l'employé (voir utils/documentGenerator.js).
//
// On ne modifie PAS la base de données ni l'API : le backend continue de
// renvoyer `code` et `libelle` en français comme aujourd'hui. Cette table ne
// fait que mapper ces valeurs vers l'équivalent arabe au moment de générer un
// document, pour éviter qu'un mot français ne s'affiche dans un document RTL.

// Par code (identifiant stable) — priorité sur le libellé.
const TYPE_CONGE_PAR_CODE = {
  ANNUELLE: 'إدارية',
  ANNUEL: 'إدارية',
  ADMINISTRATIVE: 'إدارية',
  EXCEPTIONNELLE: 'استثنائية',
  EXCEPTIONNEL: 'استثنائية',
  MALADIE: 'مرضية',
  MATERNITE: 'الوضع (رخصة الأمومة)',
  PATERNITE: 'رخصة الأبوة',
  SANS_SOLDE: 'بدون أجر',
}

// Par mots-clés dans le libellé français (fallback si le code ne correspond
// à rien de connu — insensible à la casse et aux accents).
const MOTS_CLES_LIBELLE = [
  [/exception/i, 'استثنائية'],
  [/maladie|m[ée]dical/i, 'مرضية'],
  [/maternit/i, 'الوضع (رخصة الأمومة)'],
  [/paternit/i, 'رخصة الأبوة'],
  [/sans\s*solde/i, 'بدون أجر'],
  [/annuel|administrat/i, 'إدارية'],
]

/**
 * Traduit un objet `typeConge` (tel que renvoyé par l'API : { code, libelle })
 * vers son équivalent arabe, pour utilisation dans un document officiel.
 * Ne renvoie jamais le texte français brut : à défaut de correspondance
 * connue, retombe sur un terme arabe neutre plutôt que de laisser fuiter du
 * français dans un document RTL.
 */
export function typeCongeEnArabe(typeConge) {
  if (!typeConge) return ''
  const code = (typeConge.code || '').trim().toUpperCase()
  if (TYPE_CONGE_PAR_CODE[code]) return TYPE_CONGE_PAR_CODE[code]

  const libelle = typeConge.libelle || ''
  for (const [regex, ar] of MOTS_CLES_LIBELLE) {
    if (regex.test(libelle)) return ar
  }

  // Terme neutre par défaut (« congé ») — jamais le libellé français brut.
  return 'رخصة'
}
