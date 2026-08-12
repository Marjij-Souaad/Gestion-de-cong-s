# GSM — Gestion des Congés

Application de gestion des congés des employés, développée dans le cadre d'un stage pour le Conseil de la Préfecture d'Oujda-Angad.

Le système gère le cycle complet d'une demande de congé — de la saisie par l'employé jusqu'à la validation hiérarchique — avec calendrier, jours fériés, soldes de congés et génération de documents administratifs officiels en arabe.

## Rôles

- **Employé** — crée ses demandes de congé, consulte son solde, son calendrier et l'historique de ses demandes.
- **Chef de service** — valide ou refuse les demandes de son service, gère les comptes en attente d'approbation.
- **RH** — vue globale sur tous les services, gestion des employés, des services, des jours fériés, des types de congé et validation finale des demandes.

## Stack technique

**Backend (racine du repo)**
- Java 17 / Spring Boot
- Spring Security + JWT (authentification par rôle)
- Spring Data JPA + PostgreSQL
- Maven

**Frontend (dossier `frontend/`)**
- React 19 + React Router
- Vite
- Tailwind CSS

## Fonctionnalités principales

- Demande de congé avec calcul automatique des jours ouvrés (week-ends et jours fériés exclus)
- Calendrier d'équipe : affichage de tous les employés en congé simultanément
- Gestion des jours fériés (nationaux et religieux), avec vue Présents / Absents par jour férié pour le RH
- Workflow de validation hiérarchique (Chef de service → RH)
- Génération de documents officiels en arabe (demande de congé annuel, avis de départ, avis de retour), avec calcul des dates et des durées correctement accordé en arabe
- Messagerie interne et notifications
- Historique des demandes et soldes de congés par employé

## Lancer le projet en local

### Backend

Copier `src/main/resources/application.properties.example` vers `src/main/resources/application.properties`, puis adapter l'URL, le nom d'utilisateur, le mot de passe de la base de données et la clé JWT :

```
./mvnw spring-boot:run
```

Le backend démarre sur `http://localhost:8080`.

### Frontend

Copier `frontend/.env.example` vers `frontend/.env` (adapter `VITE_API_URL` si besoin), puis :

```
cd frontend
npm install
npm run dev
```

Le frontend démarre sur `http://localhost:5173` et communique avec le backend via `VITE_API_URL`.

## Structure du repo

```
.
├── src/                      # Backend Spring Boot
├── pom.xml
├── frontend/                 # Frontend React
│   ├── src/
│   └── package.json
└── README.md
```
