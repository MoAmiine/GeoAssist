# GeoAssist — Gestion des Interventions Techniques de Proximité

Application web Full-Stack MERN permettant aux clients de signaler des pannes sur des sites géolocalisés et aux techniciens de rechercher, prendre en charge et suivre les interventions à proximité.

## Architecture
- **Backend (`Backend/`)** : API REST Node.js / Express organisée en `routes/`, `controllers/`, `services/`, `models/`, `middlewares/`, `utils/` et `seed/`.
- **Frontend (`frontend/`)** : SPA React (Vite) avec React Router, Context API (`AuthContext`), Tailwind CSS et Leaflet / React-Leaflet.
- **Base de données** : MongoDB avec index géospatial `2dsphere`.

## Installation & Démarrage local

### 1. Backend + MongoDB (via Docker)
```bash
cp Backend/.env.example Backend/.env
docker compose up --build -d
docker compose exec backend npm run seed
```
API accessible sur `http://localhost:5001/api/health`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Interface accessible sur `http://localhost:5173`.

### 3. Tests unitaires
```bash
docker compose exec backend npm test
```

## Comptes de test (`seed.js`)
- **Clients** : `client1@geoassist.ma` / `client2@geoassist.ma` (mdp : `password123`)
- **Techniciens** : `tech1@geoassist.ma` (disponible) / `tech2@geoassist.ma` (mdp : `password123`)

## Modèles de données
- **Users** : `nom`, `email` (unique), `password` (bcrypt), `role` (`client` | `technicien`), `disponible`, `location` (GeoJSON Point), `positionUpdatedAt`.
- **Secteurs** : `code` (unique), `libelle`, `actif`.
- **Sites** : `nom`, `adresse`, `client`, `secteur`, `location` (GeoJSON Point). Figés (point + secteur) dès le 1er signalement.
- **Interventions** : `titre`, `description`, `client`, `site`, `secteur`, `technicien`, `location` (copie du site, index `2dsphere`), `statut` (`a_prendre_en_charge` → `affectee` → `en_cours` → `terminee`), `historique`, `notes` (1–1000 car.), `closedAt`.

## Endpoints principaux
- `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/secteurs?actif=true`
- `GET /api/sites`, `POST /api/sites`, `PATCH /api/sites/:id`
- `GET /api/interventions`, `POST /api/interventions`, `GET /api/interventions/:id`
- `GET /api/interventions/proches?rayon=...`
- `PATCH /api/interventions/:id/prise-en-charge`, `PATCH /api/interventions/:id/statut`
- `POST /api/interventions/:id/notes`
- `PATCH /api/techniciens/me/position`, `PATCH /api/techniciens/me/disponibilite`
- `GET /api/statistiques/secteurs?dateDebut=...&dateFin=...`

## GeoJSON, Index `2dsphere` & Agrégations MongoDB
- Toutes les coordonnées respectent le format GeoJSON `Point` : `{ type: "Point", coordinates: [longitude, latitude] }`.
- Un index `2dsphere` est défini sur `Interventions.location` pour exécuter les requêtes géospatiales directement.
- **Proximité (`$geoNear`)** : `$geoNear` en 1re étape (rayon 0.1–50 km), filtre `statut: "a_prendre_en_charge"`, `$limit: 5`, `$lookup` site/secteur, conversion en km.
- **Statistiques (`$match` + `$group` + `$avg`)** : regroupe les interventions du client par secteur (y compris secteurs désactivés), calcule le total, le nombre terminé et le délai moyen en minutes (`closedAt - createdAt`).

## Dépendances principales
- **Backend** : `express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `jest`, `nodemon`.
- **Frontend** : `react`, `react-router-dom`, `axios`, `leaflet`, `react-leaflet`, `tailwindcss`.