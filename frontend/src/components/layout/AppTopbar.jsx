import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, ChevronDown, ImagePlus, UserRound, LogOut } from 'lucide-react'
import { roleLabel } from '@/data/navigation'
import { api } from '@/utils/api'
import NotificationsPanel from '@/components/shared/NotificationsPanel'
import SearchPanel from '@/components/shared/SearchPanel'
import ProfilePhotoModal from '@/components/shared/ProfilePhotoModal'
import Avatar from '@/components/ui/Avatar'
import { useProfile } from '@/context/ProfileContext'
import { useAuth } from '@/context/AuthContext'
import { basePathByRouteRole } from '@/utils/roles'

export default function AppTopbar({ user, title, subtitle }) {
  const { photoUrl } = useProfile()
  const { logout } = useAuth()
  const [notifs, setNotifs] = useState([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const notifRef = useRef(null)
  const profileRef = useRef(null)
  const navigate = useNavigate()
  const unreadCount = notifs.filter((n) => !n.lu).length

  useEffect(() => {
    let cancelled = false
    if (user?.id) {
      api.getNotifications(user.id)
        .then((data) => { if (!cancelled) setNotifs(data || []) })
        .catch(() => {})
    }
    return () => { cancelled = true }
  }, [user?.id])

  useEffect(() => {
    function handleClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function marquerLue(id) {
    setNotifs((list) => list.map((n) => (n.id === id ? { ...n, lu: true } : n)))
    api.marquerNotificationLue(id)
      .then(() => window.dispatchEvent(new Event('gsm:refresh-badges')))
      .catch(() => {})
  }

  function marquerToutesLues() {
    const aLire = notifs.filter((n) => !n.lu)
    setNotifs((list) => list.map((n) => ({ ...n, lu: true })))
    Promise.all(aLire.map((n) => api.marquerNotificationLue(n.id).catch(() => {})))
      .then(() => window.dispatchEvent(new Event('gsm:refresh-badges')))
  }

  function handleLogout() {
    setShowProfileMenu(false)
    logout()
    navigate('/connexion')
  }

  return (
    <header className="no-print flex items-center justify-between border-b border-cream-dark bg-white/80 px-8 py-4 backdrop-blur">
      <div>
        <h1 className="font-display text-xl text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-ink-soft">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => setShowSearch(true)}
          className="rounded-lg p-2 text-ink-soft hover:bg-cream-dark"
          aria-label="Rechercher"
        >
          <Search size={18} />
        </button>

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs((s) => !s)}
            className="relative rounded-lg p-2 text-ink-soft hover:bg-cream-dark"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson-500 px-1 text-[9px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>
          {showNotifs && (
            <NotificationsPanel
              notifications={notifs}
              onMarkAllRead={marquerToutesLues}
              onMarkRead={marquerLue}
            />
          )}
        </div>

        {/* Menu profil */}
        <div className="relative border-l border-cream-dark pl-4" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu((s) => !s)}
            className="flex items-center gap-2.5 rounded-lg py-1 pr-1 hover:bg-cream-dark/40"
          >
            <Avatar photoUrl={photoUrl} prenom={user.prenom} nom={user.nom} />
            <div className="text-left text-sm leading-tight">
              <p className="font-medium text-ink">{user.prenom} {user.nom}</p>
              <p className="text-xs text-ink-soft">
                {roleLabel[user.routeRole]}
                {user.serviceNom ? ` · ${user.serviceNom}` : ''}
                {user.bureau ? ` · Bureau ${user.bureau}` : ''}
              </p>
            </div>
            <ChevronDown size={14} className="text-ink-soft" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-cream-dark bg-white py-1 shadow-[0_12px_40px_-12px_rgba(30,35,51,0.25)]">
              <button
                onClick={() => { setShowProfileMenu(false); navigate(`${basePathByRouteRole[user.routeRole]}/profil`) }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-cream/60"
              >
                <UserRound size={15} /> Mon profil
              </button>
              <button
                onClick={() => { setShowProfileMenu(false); setShowPhotoModal(true) }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-cream/60"
              >
                <ImagePlus size={15} /> Modifier la photo de profil
              </button>
              <div className="my-1 border-t border-cream-dark" />
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-crimson-500 hover:bg-red-50"
              >
                <LogOut size={15} /> Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>

      {showSearch && (
        <SearchPanel role={user.routeRole} serviceId={user.serviceId} onClose={() => setShowSearch(false)} />
      )}

      {showPhotoModal && <ProfilePhotoModal user={user} onClose={() => setShowPhotoModal(false)} />}
    </header>
  )
}
