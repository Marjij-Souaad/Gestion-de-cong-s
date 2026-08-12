import { Navigate } from 'react-router-dom'
import AppSidebar from './AppSidebar'
import AppTopbar from './AppTopbar'
import { useAuth } from '@/context/AuthContext'
import { basePathByRouteRole } from '@/utils/roles'

export default function AppLayout({ role, title, subtitle, children }) {
  const { user, loading } = useAuth()

  if (loading) return null

  if (!user) return <Navigate to="/connexion" replace />

  // Empêche un employé d'accéder aux pages /app/chef/* ou /app/rh/* (et inversement)
  // en tapant directement l'URL.
  if (user.routeRole !== role) {
    return <Navigate to={basePathByRouteRole[user.routeRole] || '/app/employe'} replace />
  }

  return (
    <div className="flex min-h-screen bg-cream">
      <AppSidebar role={role} />
      <div className="flex min-h-screen flex-1 flex-col">
        <AppTopbar user={user} title={title} subtitle={subtitle} />
        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  )
}
