// Les 3 gabarits officiels fournis par l'utilisateur (formulaires administratifs marocains).
// Chaque champ ci-dessous correspond à une case du document papier scanné.
// Le document généré reste fidèle à la structure originale (arabe, RTL),
// mais chaque bloc s'adapte en hauteur au contenu (pas de position fixe) pour ne
// jamais casser la mise en page lors de l'impression/export PDF, quelle que soit
// la longueur du texte saisi.

export const documentTemplates = [
  {
    id: 'annuelle',
    titreFr: 'Demande de congé annuel',
    titreAr: 'طلب الرخصة السنوية',
    description: 'Lettre officielle adressée au Président du Conseil, demande de congé annuel.',
    champs: [
      { key: 'nom', labelAr: 'الاسم', labelFr: 'Nom complet', type: 'text', requis: true },
      { key: 'gradeAdministratif', labelAr: 'الدرجة الإدارية', labelFr: 'Grade administratif', type: 'text', requis: true },
      { key: 'ppr', labelAr: 'رقم ب.ت.و', labelFr: 'Numéro PPR', type: 'text', requis: true },
      { key: 'dateTitularisation', labelAr: 'التعيين', labelFr: 'Date de titularisation', type: 'date', requis: false },
      { key: 'unite', labelAr: 'وحدة في', labelFr: 'Unité / Service', type: 'text', requis: true },
      { key: 'annee', labelAr: 'برسم سنة', labelFr: 'Année de référence', type: 'text', requis: true },
      { key: 'dureeJours', labelAr: 'المدة (بالأيام)', labelFr: 'Durée (en jours)', type: 'number', requis: true },
      { key: 'dateDebut', labelAr: 'تاريخ الابتداء', labelFr: 'Date de début', type: 'date', requis: true },
    ],
  },
  {
    id: 'depart',
    titreFr: 'Avis de départ en congé',
    titreAr: 'إشعار بذهاب في رخصة',
    description: 'Avis interne signalant le départ effectif de l’agent en congé.',
    champs: [
      { key: 'mslaha', labelAr: 'مصلحة', labelFr: 'Service', type: 'text', requis: true },
      { key: 'nom', labelAr: 'أنا الموقع (ة) أسفله', labelFr: 'Nom complet', type: 'text', requis: true },
      { key: 'gradeAdministratif', labelAr: 'الدرجة الإدارية', labelFr: 'Grade administratif', type: 'text', requis: true },
      {
        key: 'typeConge',
        labelAr: 'نوع الرخصة',
        labelFr: 'Type de congé',
        type: 'select',
        requis: true,
        options: [
          { value: 'إدارية', labelFr: 'Administrative' },
          { value: 'استثنائية', labelFr: 'Exceptionnelle' },
        ],
      },
      { key: 'dateDebut', labelAr: 'ابتداء من', labelFr: 'Date de début', type: 'date', requis: true },
      { key: 'dureeJours', labelAr: 'المدة (بالأيام)', labelFr: 'Durée (en jours)', type: 'number', requis: true },
      { key: 'dateRetour', labelAr: 'تاريخ الرجوع', labelFr: 'Date de retour prévue', type: 'date', requis: true },
    ],
  },
  {
    id: 'retour',
    titreFr: 'Avis de retour de congé',
    titreAr: 'إشعار برجوع من رخصة',
    description: 'Constat officiel du retour de l’agent après utilisation de son congé.',
    champs: [
      { key: 'mslaha', labelAr: 'مصلحة', labelFr: 'Service', type: 'text', requis: true },
      { key: 'nom', labelAr: 'إن السيد (ة)', labelFr: 'Nom complet', type: 'text', requis: true },
      { key: 'gradeAdministratif', labelAr: 'الدرجة الإدارية', labelFr: 'Grade administratif', type: 'text', requis: true },
      { key: 'dateRetourEffectif', labelAr: 'قد رجع (ت) من رخصته (ها) يوم', labelFr: 'Date de retour effectif', type: 'date', requis: true },
      { key: 'dateDebutConge', labelAr: 'بعد استفادته (ها) من رخصته (ها) من', labelFr: 'Début du congé initial', type: 'date', requis: true },
      { key: 'dateFinConge', labelAr: 'إلى', labelFr: 'Fin du congé initial', type: 'date', requis: true },
      { key: 'refDecision', labelAr: 'بناء على', labelFr: 'Référence de la décision', type: 'text', requis: false },
      { key: 'dateRefDecision', labelAr: 'بتاريخ', labelFr: 'Date de la décision', type: 'date', requis: false },
      { key: 'joursRestants', labelAr: 'عدد الأيام المتبقية هي', labelFr: 'Jours restants', type: 'number', requis: true },
    ],
  },
]

export function getTemplate(id) {
  return documentTemplates.find((t) => t.id === id) || documentTemplates[0]
}
