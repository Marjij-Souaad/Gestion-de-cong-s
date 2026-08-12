import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import PagePlaceholder from '@/components/shared/PagePlaceholder'

import LandingPage from '@/pages/public/LandingPage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'

import EmployeeDashboard from '@/pages/employee/EmployeeDashboard'
import NewDemandePage from '@/pages/employee/NewDemandePage'
import DemandePreviewPage from '@/pages/employee/DemandePreviewPage'
import MesDemandesPage from '@/pages/employee/MesDemandesPage'
import CalendrierPage from '@/pages/employee/CalendrierPage'
import HistoriquePage from '@/pages/employee/HistoriquePage'
import MessageriePage from '@/pages/employee/MessageriePage'

import ChefDashboard from '@/pages/chef/ChefDashboard'
import DemandesATraiterPage from '@/pages/chef/DemandesATraiterPage'
import ComptesEnAttentePage from '@/pages/chef/ComptesEnAttentePage'
import MonServicePage from '@/pages/chef/MonServicePage'
import RHDashboard from '@/pages/rh/RHDashboard'
import StatistiquesPage from '@/pages/rh/StatistiquesPage'
import EmployesPage from '@/pages/rh/EmployesPage'
import ServicesPage from '@/pages/rh/ServicesPage'
import ToutesDemandesPage from '@/pages/rh/ToutesDemandesPage'
import JoursFeriesPage from '@/pages/rh/JoursFeriesPage'
import ComptesEnAttenteRHPage from '@/pages/rh/ComptesEnAttentePage'
import ProfilPage from '@/pages/shared/ProfilPage'
import NotificationsPage from '@/pages/shared/NotificationsPage'
import DocumentsPage from '@/pages/shared/DocumentsPage'
import ParametresPage from '@/pages/shared/ParametresPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/connexion" element={<LoginPage />} />
        <Route path="/inscription" element={<RegisterPage />} />
        <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />

        {/* Espace Employé */}
        <Route path="/app/employe" element={<Layout role="employe" title="Tableau de bord"><EmployeeDashboard /></Layout>} />
        <Route path="/app/employe/nouvelle-demande" element={<Layout role="employe" title="Nouvelle demande"><NewDemandePage /></Layout>} />
        <Route path="/app/employe/nouvelle-demande/apercu" element={<Layout role="employe" title="Aperçu de la demande"><DemandePreviewPage /></Layout>} />
        <Route path="/app/employe/demandes" element={<Layout role="employe" title="Mes demandes"><MesDemandesPage /></Layout>} />
        <Route path="/app/employe/calendrier" element={<Layout role="employe" title="Calendrier"><CalendrierPage /></Layout>} />
        <Route path="/app/employe/historique" element={<Layout role="employe" title="Historique"><HistoriquePage /></Layout>} />
        <Route path="/app/employe/messagerie" element={<Layout role="employe" title="Messagerie"><MessageriePage role="employe" /></Layout>} />
        <Route path="/app/employe/notifications" element={<Layout role="employe" title="Notifications"><NotificationsPage /></Layout>} />
        <Route path="/app/employe/documents" element={<Layout role="employe" title="Mes documents"><DocumentsPage /></Layout>} />
        <Route path="/app/employe/profil" element={<Layout role="employe" title="Mon profil"><ProfilPage role="employe" /></Layout>} />
        <Route path="/app/employe/parametres" element={<Layout role="employe" title="Paramètres"><ParametresPage /></Layout>} />

        {/* Espace Chef de service */}
        <Route path="/app/chef" element={<Layout role="chef" title="Tableau de bord — Chef de service"><ChefDashboard /></Layout>} />
        <Route path="/app/chef/demandes" element={<Layout role="chef" title="Demandes à traiter"><DemandesATraiterPage /></Layout>} />
        <Route path="/app/chef/comptes-attente" element={<Layout role="chef" title="Comptes en attente"><ComptesEnAttentePage /></Layout>} />
        <Route path="/app/chef/service" element={<Layout role="chef" title="Mon service"><MonServicePage /></Layout>} />
        <Route path="/app/chef/calendrier" element={<Layout role="chef" title="Calendrier équipe"><CalendrierPage /></Layout>} />
        <Route path="/app/chef/nouvelle-demande" element={<Layout role="chef" title="Nouvelle demande"><NewDemandePage /></Layout>} />
        <Route path="/app/chef/historique" element={<Layout role="chef" title="Historique"><HistoriquePage /></Layout>} />
        <Route path="/app/chef/messagerie" element={<Layout role="chef" title="Messagerie"><MessageriePage role="chef" /></Layout>} />
        <Route path="/app/chef/notifications" element={<Layout role="chef" title="Notifications"><NotificationsPage /></Layout>} />
        <Route path="/app/chef/documents/apercu" element={<Layout role="chef" title="Aperçu du document"><DemandePreviewPage /></Layout>} />
        <Route path="/app/chef/documents" element={<Layout role="chef" title="Documents"><DocumentsPage /></Layout>} />
        <Route path="/app/chef/profil" element={<Layout role="chef" title="Mon profil"><ProfilPage role="chef" /></Layout>} />
        <Route path="/app/chef/parametres" element={<Layout role="chef" title="Paramètres"><ParametresPage /></Layout>} />

        {/* Espace RH */}
        <Route path="/app/rh" element={<Layout role="rh" title="Tableau de bord RH"><RHDashboard /></Layout>} />
        <Route path="/app/rh/demandes" element={<Layout role="rh" title="Toutes les demandes"><ToutesDemandesPage /></Layout>} />
        <Route path="/app/rh/comptes-attente" element={<Layout role="rh" title="Comptes en attente"><ComptesEnAttenteRHPage /></Layout>} />
        <Route path="/app/rh/employes" element={<Layout role="rh" title="Employés"><EmployesPage /></Layout>} />
        <Route path="/app/rh/services" element={<Layout role="rh" title="Services"><ServicesPage /></Layout>} />
        <Route path="/app/rh/statistiques" element={<Layout role="rh" title="Statistiques"><StatistiquesPage /></Layout>} />
        <Route path="/app/rh/calendrier" element={<Layout role="rh" title="Calendrier global"><CalendrierPage /></Layout>} />
        <Route path="/app/rh/historique" element={<Layout role="rh" title="Historique"><HistoriquePage /></Layout>} />
        <Route path="/app/rh/jours-feries" element={<Layout role="rh" title="Jours fériés"><JoursFeriesPage /></Layout>} />
        <Route path="/app/rh/messagerie" element={<Layout role="rh" title="Messagerie"><MessageriePage role="rh" /></Layout>} />
        <Route path="/app/rh/notifications" element={<Layout role="rh" title="Notifications"><NotificationsPage /></Layout>} />
        <Route path="/app/rh/documents/apercu" element={<Layout role="rh" title="Aperçu du document"><DemandePreviewPage /></Layout>} />
        <Route path="/app/rh/documents" element={<Layout role="rh" title="Documents"><DocumentsPage /></Layout>} />
        <Route path="/app/rh/profil" element={<Layout role="rh" title="Mon profil"><ProfilPage role="rh" /></Layout>} />
        <Route path="/app/rh/parametres" element={<Layout role="rh" title="Paramètres de l'application"><ParametresPage /></Layout>} />

        <Route path="*" element={<Layout role="employe" title="Page introuvable"><Placeholder n="Page introuvable (404)" /></Layout>} />
      </Routes>
    </BrowserRouter>
  )
}

function Layout({ role, title, children }) {
  return <AppLayout role={role} title={title}>{children}</AppLayout>
}

function Placeholder({ n }) {
  return <PagePlaceholder title={n} description="Interface prévue dans l'architecture (voir ARCHITECTURE.md) — à développer dans une prochaine itération." />
}
