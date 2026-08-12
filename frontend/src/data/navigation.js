import {
  LayoutDashboard, FilePlus2, ListChecks, CalendarDays, History,
  MessageCircle, Bell, FolderOpen, User, Settings, Users, BarChart3, Building2, PartyPopper, UserCheck,
} from 'lucide-react'

export const navByRole = {
  employe: [
    { label: 'Tableau de bord', icon: LayoutDashboard, to: '/app/employe' },
    { label: 'Mes demandes', icon: ListChecks, to: '/app/employe/demandes' },
    { label: 'Nouvelle demande', icon: FilePlus2, to: '/app/employe/nouvelle-demande' },
    { label: 'Calendrier', icon: CalendarDays, to: '/app/employe/calendrier' },
    { label: 'Historique', icon: History, to: '/app/employe/historique' },
    { label: 'Messagerie', icon: MessageCircle, to: '/app/employe/messagerie' },
    { label: 'Notifications', icon: Bell, to: '/app/employe/notifications' },
    { label: 'Mes documents', icon: FolderOpen, to: '/app/employe/documents' },
    { label: 'Mon profil', icon: User, to: '/app/employe/profil' },
    { label: 'Paramètres', icon: Settings, to: '/app/employe/parametres' },
  ],
  chef: [
    { label: 'Tableau de bord', icon: LayoutDashboard, to: '/app/chef' },
    { label: 'Demandes à traiter', icon: ListChecks, to: '/app/chef/demandes' },
    { label: 'Comptes en attente', icon: UserCheck, to: '/app/chef/comptes-attente' },
    { label: 'Mon service', icon: Building2, to: '/app/chef/service' },
    { label: 'Calendrier équipe', icon: CalendarDays, to: '/app/chef/calendrier' },
    { label: 'Nouvelle demande', icon: FilePlus2, to: '/app/chef/nouvelle-demande' },
    { label: 'Historique', icon: History, to: '/app/chef/historique' },
    { label: 'Messagerie', icon: MessageCircle, to: '/app/chef/messagerie' },
    { label: 'Notifications', icon: Bell, to: '/app/chef/notifications' },
    { label: 'Documents', icon: FolderOpen, to: '/app/chef/documents' },
    { label: 'Mon profil', icon: User, to: '/app/chef/profil' },
    { label: 'Paramètres', icon: Settings, to: '/app/chef/parametres' },
  ],
  rh: [
    { label: 'Tableau de bord', icon: LayoutDashboard, to: '/app/rh' },
    { label: 'Toutes les demandes', icon: ListChecks, to: '/app/rh/demandes' },
    { label: 'Comptes en attente', icon: UserCheck, to: '/app/rh/comptes-attente' },
    { label: 'Employés', icon: Users, to: '/app/rh/employes' },
    { label: 'Services', icon: Building2, to: '/app/rh/services' },
    { label: 'Statistiques', icon: BarChart3, to: '/app/rh/statistiques' },
    { label: 'Calendrier global', icon: CalendarDays, to: '/app/rh/calendrier' },
    { label: 'Historique', icon: History, to: '/app/rh/historique' },
    { label: 'Jours fériés', icon: PartyPopper, to: '/app/rh/jours-feries' },
    { label: 'Messagerie', icon: MessageCircle, to: '/app/rh/messagerie' },
    { label: 'Notifications', icon: Bell, to: '/app/rh/notifications' },
    { label: 'Documents', icon: FolderOpen, to: '/app/rh/documents' },
    { label: 'Mon profil', icon: User, to: '/app/rh/profil' },
    { label: 'Paramètres', icon: Settings, to: '/app/rh/parametres' },
  ],
}

export const roleLabel = {
  employe: 'Employé',
  chef: 'Chef de service',
  rh: 'Responsable RH',
}
