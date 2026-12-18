# FormulaTrack

Application web destinée aux joueurs (sim-racing) et pilotes réels souhaitant s’améliorer grâce aux données historiques de Formule 1 : consulter les pilotes, circuits et résumés de courses, analyser les performances et les arrêts aux stands, gérer ses favoris et comparer ses temps au tour personnels (`user-laps`) aux performances des pilotes professionnels.

Projet de l’épreuve finale **420-514 — Collecte et interprétation des données**, automne 2026, Cégep Marie-Victorin, groupe 0002.

## Table des matières

 1. [Aperçu et portée](#1-aperçu-et-portée)
 2. [Architecture et patrons de conception](#2-architecture-et-patrons-de-conception)
 3. [Sources de données, volume et qualité](#3-sources-de-données-volume-et-qualité)
 4. [Prérequis](#4-prérequis)
 5. [Installation des dépendances](#5-installation-des-dépendances)
 6. [Configuration de l’environnement](#6-configuration-de-lenvironnement)
 7. [Lancement en développement](#7-lancement-en-développement)
 8. [Déploiement et lancement en production](#8-déploiement-et-lancement-en-production)
 9. [Utilisation de l’API](#9-utilisation-de-lapi)
10. [Collecte et traitement automatiques](#10-collecte-et-traitement-automatiques)
11. [Tests et fiabilité](#11-tests-et-fiabilité)
12. [Origine du client](#12-origine-du-client)
13. [Équipe et crédits](#13-équipe-et-crédits)

---

## 1. Aperçu et portée

FormulaTrack propose :

* **Gestion de compte et rôles :** inscription, connexion par jeton JWT, modification et suppression de compte, avec deux rôles vérifiés côté serveur (`user` et `admin`).
* **Exploration des données F1 :** consultation des pilotes, circuits, Grands Prix, sessions, positions et analyses de courses passées.
* **Suivi personnel :** gestion des favoris (pilotes, circuits, courses) et enregistrement/comparaison des temps au tour personnels (`user-laps`) avec ceux des pilotes F1.
* **Tableau de bord utilisateur :** indicateurs et graphiques issus des données **Gold**, filtres par course/pilote, tableaux paginés et date de mise à jour.
* **Tableau de bord administrateur :** déclenchement manuel du pipeline de collecte et de traitement, suivi de son état d’exécution (`running`, `lastRun`) et indicateurs de suivi.

### Hors portée

* **Le suivi de courses en direct (temps réel) :** le projet traite exclusivement des données historiques collectées via l'API OpenF1 (2023–2026).

---

## 2. Architecture et patrons de conception

```text
 Client React (Vite)  ──HTTPS / JSON──►  API NestJS (/api/v1)  ◄──►  MongoDB Atlas
                                               │                     Bronze · Silver · Gold
                                               │ spawn (python3)     + collections de gestion
                                               ▼
                                 Pipeline Python (pandas, NumPy) ◄── OpenF1 API
```

| Partie | Technologie | Rôle |
| --- | --- | --- |
| **Client** | React, Vite, React Router, Axios | Interfaces, tableaux de bord utilisateur et administrateur |
| **API** | NestJS, TypeScript, Mongoose, Swagger | Authentification JWT, rôles, CRUD, pagination, accès aux données Gold et déclenchement du pipeline |
| **Pipeline** | Python 3, `pandas`, `pymongo`, `requests` | Collecte (Bronze), nettoyage (Silver) et calculs analytiques (Gold) |
| **Base de données** | MongoDB Atlas | Persistance des couches Bronze, Silver, Gold et des collections de gestion |

### Patrons et choix de conception

* **Architecture en couches (NestJS) :** séparation claire entre modules, contrôleurs, services, schémas Mongoose et DTO (`class-validator` / `class-transformer`).
* **Injection de dépendances :** utilisée par NestJS pour découpler les contrôleurs, services, modèles Mongoose et Guards.
* **Guards et contrôle d’accès côté serveur :** `AuthGuard` (validation du JWT) et `AdminGuard` (vérification du rôle administrateur, héritant d’`AuthGuard`).
* **Architecture en médaillon :** **Bronze** (données brutes non altérées), **Silver** (données normalisées et nettoyées), **Gold** (indicateurs précalculés par course prêts pour les graphiques).
* **Pagination, filtres et agrégations côté serveur :** le client ne reçoit jamais l’ensemble des observations brutes.
* **Exécution multi-runtime en conteneur :** en production, le backend tourne dans un conteneur Docker embarquant Node.js 22 et Python 3, permettant à `DataUpdateService` de lancer les scripts Python via `spawn`.

### Index principaux

#### Collections métier et gestion (Mongoose)

| Collection / Modèle | Index | Type | Rôle |
| --- | --- | --- | --- |
| `User` | `email` | Unique | Garantit l’unicité des comptes (stocké en minuscules) |
| `UserLap` | `{ userId: 1, circuitKey: 1, lapTime: 1 }` | Composé | Recherche des meilleurs temps personnels par circuit |
| `UserLap` | `{ userId: 1, createdAt: -1 }` | Composé | Historique chronologique des tours |
| `Circuit` | `circuitKey` | Unique | Identification unique d’un circuit |
| `GrandPrix` (`grandprixes`) | `meetingKey` | Unique | Identification unique d’un Grand Prix |
| `GrandPrix` (`grandprixes`) | `year`, `circuitKey` | Simple | Filtrage par saison et par circuit |
| `Session` | `sessionKey` | Unique | Identification unique d’une session |
| `Session` | `meetingKey` | Simple | Lien vers le Grand Prix parent |
| `Session` | `{ circuitKey: 1, sessionType: 1 }` | Composé | Filtrage par circuit et type de session |
| `Driver` | `driverKey` | Unique | Identification unique d’un pilote |
| `Driver` | `seasons.year` | Simple | Recherche par saison (sous-documents `DriverSeason`) |
| `Lap` | `{ sessionKey: 1, driverKey: 1, lapNumber: 1 }` | Unique composé | Garantit l’unicité d’un tour dans une session |
| `Lap` | `{ circuitKey: 1, driverKey: 1 }` | Composé | Comparaison par circuit et par pilote |
| `Result` | `{ sessionKey: 1, driverKey: 1 }` | Unique composé | Un résultat par pilote et par session |
| `Result` | `driverKey` | Simple | Historique des résultats d’un pilote |
| `Position` | `{ sessionKey: 1, driverKey: 1, date: 1 }` | Unique composé | Unicité d’une position horodatée |
| `RaceEvent` (`raceevents`) | `eventKey` | Unique | Identification unique d’un événement |
| `RaceEvent` (`raceevents`) | `{ sessionKey: 1, type: 1, date: 1 }` | Composé | Chronologie d’une session filtrée par type |
| `RaceEvent` (`raceevents`) | `{ sessionKey: 1, driverKey: 1 }` | Composé | Événements par pilote dans une course |
| `GoldCourse` (`gold_courses`) | `_id` (`sessionKey`) | Primaire | Accès direct aux analyses Gold d’une course |

#### Couches Bronze et Silver (Pipeline Python)

* Index uniques garantissant l’absence de doublons lors des réimportations (`$setOnInsert`).

---

## 3. Sources de données, volume et qualité

| Source | Contenu | Accès |
| --- | --- | --- |
| [OpenF1](https://openf1.org) | Sessions, pilotes, tours, positions, arrêts aux stands, météo, résultats | API REST gratuite et sans authentification pour les données historiques (2023–2026) |

* **Temps réel :** Les données ne correspondent pas à du temps réel. Les données sont historiques et collectées de manière périodique (voir la [section 10](#10-collecte-et-traitement-automatiques)).
* **Conditions de réutilisation :** OpenF1 est un projet indépendant, non affilié aux sociétés de Formule 1. Les marques F1, FORMULA ONE, FORMULA 1 et GRAND PRIX appartiennent à Formula One Licensing B.V.
* **Observation source et unicité :** une observation principale correspond à un tour de course d’un pilote dans une session, identifié de façon unique par la clé composite `sessionKey + driverKey + lapNumber`.
* **Volume obtenu (Bronze) :** **104 280 tours de course** répartis sur **93 courses** (2023 : 24 479 ; 2024 : 26 629 ; 2025 : 26 265 ; 2026 : 26 907), dépassant le seuil minimal de 100 000 observations distinctes.
* **Passage Bronze → Silver → Gold :**
  * **Bronze (`bronze_openf1_*`) :** 11 collections brutes avec index uniques et insertion `$setOnInsert` (0 doublon, sans écrasement).
  * **Silver :** normalisation des clés (`sessionKey`, `driverKey`, `lapNumber`), dates en UTC, jointure des relais de pneus (`tyreCompound`, `tyreAge`), marquage `isCleanLap` et conservation des valeurs manquantes comme absentes (jamais remplacées par `0`). **95 649** tours propres en Silver, puis **91 369** après retrait des neutralisations.
  * **Gold (`gold_courses`) :** calculs analytiques par course (analyses Q1 à Q7 : rythme/régularité, vitesse radar, évolution par tiers/tour, pneus, température de piste, arrêts aux stands, classement tour par tour).
* **Dates de collecte :** collectes effectuées en novembre et décembre 2026, puis effectuées automatiquement chaque semaine.
* **Reprise en cas d’indisponibilité de la source :** les données collectées étant persistées dans MongoDB Atlas (couche Bronze), l’application reste fonctionnelle même si l’API OpenF1 est temporairement indisponible.

---

## 4. Prérequis

* **Node.js 22** et `npm`
* **Python 3** avec `pip`
* **Docker** (optionnel en local, utilisé en production sur Render)
* Un cluster **MongoDB Atlas** (ou MongoDB local pour le développement)
* **Git**

---

## 5. Installation des dépendances

```bash
git clone https://github.com/Milleboy2007/FormulaTrack.git
cd FormulaTrack
```

### API (Backend)

```bash
cd backend
npm install
```

### Pipeline Python (intégré au backend)

```bash
cd backend/src/module/data-update/ingestion
python -m venv .venv
# Windows : .venv\Scripts\activate    macOS / Linux : source .venv/bin/activate
pip install -r requirements.txt
```

### Client (Frontend)

```bash
git clone https://github.com/Milleboy2007/FormulaTrack-Frontend.git
cd FormulaTrack-Frontend/Frontend
npm install
```

---

## 6. Configuration de l’environnement

Chaque partie lit ses variables dans un fichier `.env` **non versionné**. Copiez les fichiers modèles avant de remplir les valeurs :

```bash
cp .env.example .env
```

### Backend (`backend/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | Port d’écoute de l’API (ex. `3001`) |
| `MONGO_URI` | Chaîne de connexion MongoDB (incluant le nom de la base de données à la fin) |
| `JWT_SECRET` | Secret de signature des jetons JWT |
| `JWT_EXPIRES_IN` | Durée de validité des jetons JWT |
| `CORS_ORIGIN` | Origine du client autorisée (sans slash final en production) |
| `PYTHON_BIN` | Exécutable Python utilisé par `DataUpdateService` (`python` en local, `python3` dans Docker/Render) |

### Frontend (`.env`)

| Variable | Description | Exemple |
| --- | --- | --- |
| `VITE_API_URL` | URL de base de l’API consommée par le client | `http://localhost:3001` |

### Environnements

* **Développement :** exécution locale (`npm run start:dev` et `npm run dev`), fichiers `.env` locaux.
* **Test :** exécution des suites automatisées via Jest (`npm run test` / `npm run test:cov`) et validation dans le pipeline CI.
* **Production :** backend et frontend déployés sur **Render** avec HTTPS, variables d’environnement configurées dans le tableau de bord Render et base de données **MongoDB Atlas**.

---

## 7. Lancement en développement

Ouvrez un terminal pour le backend et un second pour le frontend :

```bash
# Terminal 1 : Backend API
cd backend
npm run start:dev

# Terminal 2 : Frontend Client
cd FormulaTrack-Frontend/Frontend
npm run dev
```

Le client est accessible sur `http://localhost:5173` (ou le port affiché par Vite) et l’API sur `http://localhost:3001`.

---

## 8. Déploiement et lancement en production

L’application est déployée sur **Render** avec une base de données **MongoDB Atlas** :

1. **Backend (Web Service Docker sur Render) :**

   * `Root Directory` : `backend`
   * Runtime : **Docker** (`backend/Dockerfile` multi-runtime **Node 22 + Python 3**, installant `npm ci --include=dev` et `pip3 install -r src/module/data-update/ingestion/requirements.txt`).
   * Variables d’environnement configurées sur Render : `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN` (URL exacte du Static Site frontend), `PYTHON_BIN=python3`, `NODE_ENV=production`.
   * **Keep-Alive :** une route légère `/api/health` est pingée périodiquement via [cron-job.org](https://cron-job.org/en/) pour éviter la mise en veille du service gratuit Render.

2. **Frontend (Static Site sur Render) :**

   * Compilation Vite (`npm run build`), déploiement du dossier `dist`.
   * Variable d’environnement : `VITE_API_URL` pointant vers l’URL du backend Render.
   * Règle de réécriture SPA : `/* → /index.html` (*Rewrite*).

3. **Base de données (MongoDB Atlas) :**

   * Connexion chiffrée côté serveur uniquement via `MONGO_URI`, avec identifiants isolés dans les variables d’environnement.

### URL déployées

* **Client Frontend :** https://formulatrack-frontend.onrender.com/
* **API Backend :** https://formulatrack-api-4l0q.onrender.com
* **Health Check Backend :** https://formulatrack-api-4l0q.onrender.com/api/health
* **Swagger (OpenAPI) :** https://formulatrack-api-4l0q.onrender.com/docs

---

## 9. Utilisation de l’API

* **Versionnage :** préfixe global `/api/v1`.
* **Documentation interactive (Swagger / OpenAPI) :** https://formulatrack-api-4l0q.onrender.com/docs
* **Authentification :** `POST /api/v1/auth/signin` renvoie un jeton JWT, à envoyer dans l’en-tête `Authorization: Bearer <jeton>`.
* **Pagination et filtres :** gérés côté serveur via les paramètres de requête `page`, `limit` et filtres spécifiques (ex. `sessionKey`, `driverKey`).
* **Sécurité :** `ValidationPipe` sur tous les DTO, `Helmet`, nettoyage contre les injections MongoDB, CORS restreint et limitation de taux.

| Groupe | Préfixe | Accès |
| --- | --- | --- |
| Santé (Keep-Alive) | `/api/health` | Public |
| Authentification | `/api/v1/auth` (`signin`, `signup`, `whoami`) | Public (`whoami` : authentifié) |
| Utilisateurs et favoris | `/api/v1/user` | Authentifié / Admin |
| Temps personnels | `/api/v1/user-laps` | Authentifié |
| Pilotes | `/api/v1/pilotes` | Lecture : Public — Écriture : Admin (`AdminGuard`) |
| Circuits | `/api/v1/circuits` | Lecture : Public — Écriture : Admin (`AdminGuard`) |
| Grands Prix | `/api/v1/grand-prix` | Lecture : Public — Écriture : Admin (`AdminGuard`) |
| Sessions et analyses | `/api/v1/sessions` (incl. `/:sessionKey/gold`, `/tours`, `/evenements`, `/resume`, `/comparaison`) | Lecture : Authentifié (`AuthGuard`) — Écriture : Admin (`AdminGuard`) |
| Résultats de session | `/api/v1/sessions/:sessionKey/resultats` | Lecture : Authentifié (`AuthGuard`) — Écriture : Admin (`AdminGuard`) |
| Tours | `/api/v1/laps` | Lecture : Public — Écriture : Admin (`AdminGuard`) |
| Événements de course | `/api/v1/race-events` | Lecture : Public — Écriture : Admin (`AdminGuard`) |
| Positions | `/api/v1/positions` | Lecture : Authentifié (`AuthGuard`) — Écriture : Admin (`AdminGuard`) |
| Mise à jour des données | `/api/v1/data-update` (`POST /start`, `GET /status`) | Admin (`AdminGuard`) |

---

## 10. Collecte et traitement automatiques

* **Mode :** périodique (tâche planifiée).
* **Fréquence :** tous les **lundis à 8 h**.
* **Mécanisme :** le module `DataUpdateModule` (`DataUpdateService`) utilise un `@Cron` NestJS qui exécute les scripts Python situés dans `src/module/data-update/ingestion` via `spawn` (`PYTHON_BIN`), en enchaînant l’ingestion (`ingestion.py`), le nettoyage Silver et le calcul Gold (`gold.py`).
* **Lancement manuel complémentaire :** un administrateur peut déclencher le pipeline depuis son tableau de bord via `POST /api/v1/data-update/start` (protégé par `AdminGuard`) et consulter l’état via `GET /api/v1/data-update/status`.
* **Journalisation et suivi :** requêtes, erreurs et exécutions journalisées via Winston (format JSON structuré dans la console et `logs/app.log`).

---

## 11. Tests et fiabilité

```bash
cd backend
npm run test          # tests unitaires et fonctionnels (Jest)
npm run test:cov      # rapport de couverture de code
```

* **Couverture mesurée (sur le périmètre testé) :** **91,27 %** *statements*, **95,41 %** *functions*, **90,65 %** *lines*, **77,39 %** *branches*.
* **Sécurité :** vérification des jetons JWT manquants/invalides (`401`), des droits administrateur (`403`) et de la validation stricte des DTO.
* **Intégration continue (CI) :** exécution automatisée des vérifications via GitHub Actions ([.github/workflows/ci.yml](./.github/workflows/ci.yml)).

---

## 12. Origine du client

Le frontend React (`FormulaTrack-Frontend`) a été généré à 100 % avec l’aide de l’intelligence artificielle afin de permettre à l’équipe de gagner du temps sur l’échéancier du projet et de se concentrer sur l’architecture backend, le pipeline de données (Bronze → Silver → Gold) et les tests. L’équipe s’est uniquement chargée de son déploiement sur Render.

---

## 13. Équipe et crédits

**Équipe FormulaTrack :** Aicha-Rym Souane, Nathan Lussier, Mikhael François, Dalia Amina Laifa, Ellyn Saint-Firmin.

**Source de données :** [OpenF1](https://openf1.org).