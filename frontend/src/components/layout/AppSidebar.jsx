import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { navByRole } from '@/data/navigation'
import GsmLogo from '@/components/ui/GsmLogo'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'

export default function AppSidebar({ role }) {
  const items = navByRole[role] || navByRole.employe
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [nonLusMessages, setNonLusMessages] = useState(0)
  const [nonLuesNotifs, setNonLuesNotifs] = useState(0)
  const [demandesATraiter, setDemandesATraiter] = useState(0)

  useEffect(() => {
    if (!user?.id) return
    let cancelled = false

    function reload() {
      api.getNombreMessagesNonLus(user.id)
        .then((r) => { if (!cancelled) setNonLusMessages(r?.nonLus ?? 0) })
        .catch(() => {})
      api.getNombreNonLues(user.id)
        .then((r) => { if (!cancelled) setNonLuesNotifs(r?.nonLues ?? 0) })
        .catch(() => {})

      // Nombre réel de demandes en attente de traitement, selon le rôle :
      // le chef traite les demandes de son service, le RH celles en attente RH.
      if (user.routeRole === 'chef' && user.serviceId) {
        api.getDemandesService(user.serviceId)
          .then((liste) => {
            if (!cancelled) setDemandesATraiter(liste.filter((d) => d.statut === 'EN_ATTENTE_CHEF').length)
          })
          .catch(() => {})
      } else if (user.routeRole === 'rh') {
        api.getDemandesParStatut('EN_ATTENTE_RH')
          .then((liste) => { if (!cancelled) setDemandesATraiter(liste.length) })
          .catch(() => {})
      }
    }

    reload()
    const interval = setInterval(reload, 30000)
    // Permet à n'importe quelle page (messagerie, validation de demande...)
    // de forcer un rafraîchissement immédiat des badges après une action,
    // sans attendre le prochain cycle de 30 secondes.
    window.addEventListener('gsm:refresh-badges', reload)
    return () => {
      cancelled = true
      clearInterval(interval)
      window.removeEventListener('gsm:refresh-badges', reload)
    }
  }, [user?.id, user?.routeRole, user?.serviceId])

  function handleLogout() {
    logout()
    navigate('/connexion')
  }

  function badgeReel(to, badgeStatique) {
    if (to.endsWith('/messagerie')) return nonLusMessages > 0 ? nonLusMessages : null
    if (to.endsWith('/notifications')) return nonLuesNotifs > 0 ? nonLuesNotifs : null
    if (to.endsWith('/chef/demandes') || to.endsWith('/rh/demandes')) return demandesATraiter > 0 ? demandesATraiter : null
    return badgeStatique
  }

  return (
    <aside className="no-print flex h-screen w-64 shrink-0 flex-col bg-majorelle-700 text-white">
      <div className="flex items-center gap-2 px-5 py-6">
        <GsmLogo variant="light" size={34} />
        <div>
          <p className="font-display text-lg leading-none">GSM</p>
          <p className="text-[10px] uppercase tracking-wide text-majorelle-100/70">Gestion des congés</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {items.map(({ label, icon: Icon, to, badge }) => {
          const valeurBadge = badgeReel(to, badge)
          return (
            <NavLink
              key={to}
              to={to}
              end={to.split('/').length <= 3}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-white/10 text-white font-medium'
                    : 'text-majorelle-100/80 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon size={17} strokeWidth={1.8} />
                {label}
              </span>
              {valeurBadge ? (
                <span className="rounded-full bg-gold-400 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                  {valeurBadge}
                </span>
              ) : null}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-majorelle-100/80 hover:bg-white/5 hover:text-white"
        >
          <LogOut size={17} strokeWidth={1.8} />
          Se déconnecter
        </button>
      </div>
    </aside>
  )
}
