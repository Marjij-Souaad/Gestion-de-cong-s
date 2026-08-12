import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Download, Printer, ArrowLeft } from 'lucide-react'
import Button from '@/components/ui/Button'
import { getTemplate } from '@/data/documentTemplates'
import DemandeAnnuelleDoc from '@/components/documents/DemandeAnnuelleDoc'
import AvisDepartDoc from '@/components/documents/AvisDepartDoc'
import AvisRetourDoc from '@/components/documents/AvisRetourDoc'
import { formatDateArabe, todayISODate } from '@/utils/dateUtils'

const docComponents = {
  annuelle: DemandeAnnuelleDoc,
  depart: AvisDepartDoc,
  retour: AvisRetourDoc,
}

// Nom de fichier utilisé par le navigateur comme suggestion lors de
// l'impression/export PDF ("Enregistrer" utilise document.title). On ne peut
// pas nommer le fichier autrement depuis window.print() (pas de vraie API de
// téléchargement ici), donc on pousse le nom voulu dans le titre de la page
// juste avant d'imprimer, puis on restaure le titre normal ensuite.
function nomFichier(templateId, champs) {
  const prefixe = { annuelle: 'DEMANDE_CONGE', depart: 'AVIS_DEPART', retour: 'AVIS_RETOUR' }[templateId] || 'DOCUMENT'
  const nom = (champs?.nom || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // enlève les accents latins éventuels
    .replace(/[^\p{L}\p{N}]+/gu, '_') // espaces/ponctuation -> _ (garde aussi les lettres arabes)
    .replace(/^_+|_+$/g, '')
    .toUpperCase()
  return nom ? `${prefixe}_${nom}` : prefixe
}

// Feuille A4 "universelle" : largeur fixe, hauteur libre (min-height).
// Chaque gabarit choisi grandit avec son contenu, sans jamais déborder du cadre
// ni casser la mise en page à l'impression/export PDF.
export default function DemandePreviewPage() {
  const { state, pathname } = useLocation()
  const navigate = useNavigate()
  const routeRole = pathname.split('/')[2] || 'employe' // /app/{role}/...
  const demandesPathByRole = {
    employe: '/app/employe/demandes',
    chef: '/app/chef/demandes',
    rh: '/app/rh/demandes',
  }

  if (!state?.templateId) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center text-ink-soft">
        Aucun document à afficher. Générez un document depuis la liste des demandes.
        <div className="mt-4">
          <Button onClick={() => navigate(demandesPathByRole[routeRole] || '/app/employe/demandes')}>
            Retour aux demandes
          </Button>
        </div>
      </div>
    )
  }

  const template = getTemplate(state.templateId)
  const DocComponent = docComponents[state.templateId]
  // Le document imprimé/généré est destiné à l'employé : la date du pied de
  // page doit donc être en arabe (mois en lettres arabes), pas en français.
  const today = formatDateArabe(todayISODate())

  // Le nom suggéré par le navigateur pour "Enregistrer en PDF" vient de
  // document.title : on le remplace par un nom de fichier lisible juste avant
  // d'imprimer, puis on restaure le titre normal de l'application ensuite.
  useEffect(() => {
    const titreOriginal = document.title
    document.title = nomFichier(state.templateId, state.champs)
    return () => { document.title = titreOriginal }
  }, [state.templateId, state.champs])

  function imprimer() {
    window.print()
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-print mb-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
          <ArrowLeft size={16} /> Retour
        </button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={imprimer}><Printer size={16} /> Imprimer</Button>
          <Button onClick={imprimer}><Download size={16} /> Télécharger PDF</Button>
        </div>
      </div>

      <div className="no-print mb-3 rounded-lg bg-majorelle-50 px-4 py-2 text-xs text-majorelle-600">
        Modèle sélectionné : <span className="font-semibold">{template.titreFr}</span> ({template.titreAr})
      </div>

      {/* Feuille A4 */}
      <div className="relative mx-auto min-h-[297mm] w-[210mm] max-w-full bg-white p-[13mm] shadow-lg print:shadow-none">
        {state.templateId === 'annuelle' ? (
          <DocComponent champs={state.champs} />
        ) : (
          <DocComponent champs={state.champs} />
        )}

        {state.files?.length > 0 && (
          <div dir="rtl" className="mt-5 border-t border-cream-dark pt-3 text-xs text-ink-soft">
            <p className="font-semibold text-ink">الوثائق المرفقة :</p>
            <p>{state.files.join('، ')}</p>
          </div>
        )}

        <p dir="rtl" className="mt-6 text-center text-[10px] text-ink-soft/60">
          وثيقة تم إنشاؤها عبر نظام GSM لتدبير المصالح والرخص · {today}
        </p>
      </div>
    </div>
  )
}
