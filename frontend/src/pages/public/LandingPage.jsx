import { Link } from 'react-router-dom'
import heroImage from '@/assets/hero-wilaya-oujda.png'
import GsmLogo from '@/components/ui/GsmLogo'

// Page d'accueil institutionnelle.
//
// Contrainte essentielle : l'image (façade de la Wilaya de l'Oriental, emblèmes du
// Royaume, drapeau, place) doit rester intégralement visible, sans recadrage, sans
// zoom, sans déformation — quelle que soit la résolution d'écran. On utilise donc un
// wrapper dont le ratio est verrouillé exactement sur celui du fichier source
// (1535×1024) associé à `object-fit: contain` : l'équivalent strict de
// `background-size: contain`, mais avec un rendu net garanti (pas de mise à l'échelle
// approximative propre aux images CSS de fond).
//
// Les éléments déjà présents dans l'application (logo GSM, titre de la plateforme,
// texte descriptif, boutons de connexion / inscription) sont conservés à l'identique
// et simplement repositionnés en pourcentages À L'INTÉRIEUR de ce wrapper : comme ces
// pourcentages sont relatifs à l'image elle-même (et non à la fenêtre), leur position
// reste alignée avec la place vide au sol quelle que soit la taille de l'écran, sans
// jamais recouvrir le bâtiment, les emblèmes ou le drapeau.
const IMAGE_RATIO = '1535 / 1024'

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#F7F3EA] via-[#F2ECDD] to-[#EFE6CE] p-0">
      <div
        className="relative h-auto max-h-screen w-full"
        style={{ aspectRatio: IMAGE_RATIO, maxWidth: `calc(100vh * ${1535 / 1024})` }}
      >
        {/* Image d'arrière-plan — intégrale, non recadrée, non déformée, haute résolution */}
        <img
          src={heroImage}
          alt="Siège de la Wilaya de la Région de l'Oriental — Oujda"
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-contain"
        />

        {/* Badge GSM — placé dans le ciel, entre les deux emblèmes officiels du Royaume,
            pour ne jamais les recouvrir ni recouvrir le bâtiment ou le drapeau. */}
        <div className="absolute left-1/2 top-[2.5%] z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/60 bg-white/70 px-3 py-1.5 shadow-md backdrop-blur sm:gap-2.5 sm:px-4 sm:py-2">
          <GsmLogo size={20} />
          <div className="hidden leading-none sm:block">
            <p className="font-display text-[13px] text-[#0F4C81]">GSM</p>
            <p className="text-[8px] uppercase tracking-wide text-[#0F4C81]/70">Gestion des services et des congés</p>
          </div>
        </div>

        {/* Carte titre + description + actions — posée dans la zone vide de la place,
            dans l'angle inférieur gauche, à l'écart du portail historique, du bâtiment
            principal et de son inscription. */}
        <div
          className="absolute z-20 rounded-2xl border border-white/50 bg-white/70 p-4 shadow-[0_20px_60px_-20px_rgba(15,76,129,0.35)] backdrop-blur-xl sm:rounded-3xl sm:p-6"
          style={{ left: '3%', bottom: '3%', width: 'min(34%, 380px)' }}
        >
          <h1 className="font-display text-[15px] leading-tight text-[#0F4C81] sm:text-xl lg:text-2xl">
            Gestion des Congés
            <br />
            des Employés de la Wilaya
          </h1>

          <p className="mt-2 hidden text-[11px] leading-relaxed text-[#0F4C81]/80 sm:block sm:text-xs lg:text-sm">
            Une plateforme numérique permettant aux employés, aux chefs de service et aux responsables
            des ressources humaines de gérer efficacement les demandes de congé, suivre le solde des
            congés, communiquer en temps réel et simplifier les procédures administratives.
          </p>

          <div className="mt-3 flex flex-wrap gap-2 sm:mt-5 sm:gap-3">
            <Link to="/connexion">
              <button className="rounded-lg bg-[#0F4C81] px-3.5 py-2 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#2D7D9A] sm:rounded-xl sm:px-6 sm:py-2.5 sm:text-sm">
                Se connecter
              </button>
            </Link>
            <Link to="/inscription">
              <button className="rounded-lg border-2 border-[#0F4C81] bg-white/50 px-3.5 py-2 text-[11px] font-semibold text-[#0F4C81] transition-colors hover:bg-[#E8DCC4] sm:rounded-xl sm:px-6 sm:py-2.5 sm:text-sm">
                Demander un compte
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
