# FormulaTrack

Application web pour les passionnés de Formule 1 : consulter les pilotes, les circuits et les résumés de courses, gérer ses favoris et ses temps personnels, et simuler un arrêt aux stands à partir de données historiques.

Projet de l’épreuve finale 420-514 (Collecte et interprétation des données), automne 2026, Cégep Marie-Victorin, groupe 0002.

> **Pour l’équipe :** chaque ligne marquée `TODO` doit être vérifiée ou complétée avant la remise. Une commande, une route ou une variable décrite ici qui n’existe pas dans le code est considérée comme une erreur. Supprimez cette note à la fin.

## Table des matières

1. [Aperçu et portée](#1-aperçu-et-portée)
2. [Architecture et patrons de conception](#2-architecture-et-patrons-de-conception)
3. [Sources de données](#3-sources-de-données)
4. [Prérequis](#4-prérequis)
5. [Installation des dépendances](#5-installation-des-dépendances)
6. [Configuration de l’environnement](#6-configuration-de-lenvironnement)
7. [Lancement en développement](#7-lancement-en-développement)
8. [Lancement en production](#8-lancement-en-production)
9. [Utilisation de l’API](#9-utilisation-de-lapi)
10. [Collecte et traitement automatiques](#10-collecte-et-traitement-automatiques)
11. [Tests](#11-tests)
12. [Origine du client](#12-origine-du-client)
13. [Équipe et crédits](#13-équipe-et-crédits)

## 1. Aperçu et portée

FormulaTrack propose :

- la gestion de compte (inscription, connexion, modification, suppression) avec deux rôles : utilisateur et administrateur;
- la consultation des pilotes, des circuits et des résumés de courses passées;
- des favoris (pilotes, circuits, courses) et des temps personnels comparés aux pilotes professionnels;
- un simulateur d’arrêt aux stands : pour un pilote et un tour d’une course passée, la position estimée à la sortie, le trafic et le risque d’undercut;
- un tableau de bord utilisateur et un tableau de bord administrateur.

**Hors portée :** les courses en direct et une version mobile.

## 2. Architecture et patrons de conception

```
 Client React (Vite)  ──HTTPS / JSON──►  API NestJS  /api/v1  ◄──►  MongoDB Atlas
                                              │                      Bronze · Silver · Gold
                                              │ lance / reçoit       + collections de gestion
                                              ▼
                                   Pipeline Python (pandas, NumPy)  ◄── OpenF1, MultiViewer
```

| Partie | Technologie | Rôle |
|---|---|---|
| Client | React, Vite, React Router, axios | Pages, tableaux de bord utilisateur et administrateur |
| API | NestJS, TypeScript | Authentification, rôles, CRUD, requêtes prédéfinies, accès aux données Gold |
| Pipeline | Python, pandas, NumPy | Collecte, nettoyage (Silver), calculs (Gold) |
| Base de données | MongoDB (Atlas) | Couches Bronze, Silver, Gold et collections de gestion |

**Patrons et choix de conception**

- **Architecture en couches de l’API :** modules, contrôleurs, services et DTO, chacun avec sa responsabilité (CC01).
- **Gardes NestJS :** vérification du jeton JWT et du rôle côté serveur pour chaque route protégée.
- **Architecture en médaillon :** Bronze (brut), Silver (nettoyé), Gold (prêt pour les graphiques).
- **Pagination, filtres et agrégations côté serveur :** le client ne reçoit jamais toutes les données.
- `TODO` : ajouter les autres patrons réellement utilisés (par exemple repository, injection de dépendances, stratégie) et retirer ceux qui ne le sont pas.
- `TODO` : justifier le choix des documents imbriqués ou des références, et lister les index (`Lap (circuitKey, driverKey)`, `RaceSummary (circuitKey, year)`, `CornerStats (circuitKey, cornerNumber, driverKey)`, etc.).

## 3. Sources de données

| Source | Contenu | Accès |
|---|---|---|
| [OpenF1](https://openf1.org) | Sessions, pilotes, tours, positions, arrêts aux stands, météo, résultats | API REST gratuite et sans authentification pour les données historiques (2023 et après) |
| [MultiViewer](https://multiviewer.app) | Informations sur les circuits et temps perdus aux stands (`pitLoss`) | `TODO` : préciser l’URL exacte utilisée |

- **Temps réel :** non. Les données utilisées sont historiques et sont collectées de façon périodique (voir la section 10).
- **Réutilisation :** OpenF1 est un projet indépendant, non affilié aux sociétés de Formule 1. Les marques F1, FORMULA ONE, FORMULA 1 et GRAND PRIX appartiennent à Formula One Licensing B.V. `TODO` : vérifier les conditions de réutilisation de MultiViewer.
- **Structure :** collections principales prévues : `Result`, `Lap`, `LapTelemetry`, `RaceEvent`, `RaceSummary`, `CornerStats`, ainsi que les utilisateurs, les favoris, les temps personnels et les exécutions du pipeline. `TODO` : tableau final collection par collection, avec les champs et la couche (Bronze, Silver ou Gold).
- **Observation source :** `TODO` : définir ce qu’est une observation (par exemple un tour d’un pilote dans une session) et comment son unicité est déterminée (par exemple `sessionKey + driverKey + lapNumber`).
- **Volume obtenu :** `TODO` : nombre réel d’observations distinctes en Bronze (exigence : au moins 100 000, sans doublons, sans agrégats).
- **Dates de collecte :** `TODO`.
- **Reprise si la source est indisponible :** `TODO` : copie des données ou procédure de reprise.

## 4. Prérequis

- Node.js `TODO` (version) et npm
- Python `TODO` (version) avec pip
- Un cluster MongoDB Atlas (ou MongoDB local pour le développement)
- Git

## 5. Installation des dépendances

```bash
git clone https://github.com/Milleboy2007/FormulaTrack.git
cd FormulaTrack

git clone https://github.com/Milleboy2007/FormulaTrack-Frontend.git
cd FormulaTrack-Frontend

```

**Client**

```bash
cd Frontend
npm install
```

**API** : vérifier le nom du dossier

```bash
cd backend
npm install
```

**Pipeline** `TODO` : vérifier le dossier et le fichier de dépendances

```bash
cd Pipeline
python -m venv .venv
# Windows : .venv\Scripts\activate    macOS / Linux : source .venv/bin/activate
pip install -r requirements.txt
```

## 6. Configuration de l’environnement

Chaque partie lit ses variables dans un fichier `.env` **qui n’est jamais versionné**. Copiez le modèle fourni, puis remplissez les valeurs :

```bash
cp .env.example .env
```

**Client (`Frontend/.env`)**

| Variable | Description | Exemple |
|---|---|---|
| `VITE_API_URL` | URL de base de l’API consommée par le client | `http://localhost:3000` |

**API et pipeline** `TODO` : remplacer par les noms exacts du fichier `.env.example`

| Variable | Description |
|---|---|
| `PORT` | Port de l’API |
| `MONGODB_URI` | Chaîne de connexion MongoDB |
| `JWT_SECRET` | Secret de signature des jetons JWT |
| `JWT_EXPIRES_IN` | Durée de validité des jetons |
| `CORS_ORIGIN` | Origine du client autorisée |

Ne partagez jamais le `.env`, un jeton ou un secret avec un outil externe, y compris un outil d’IA.

**Environnements** `TODO` : décrire les trois environnements (développement, test, production) : fichiers de configuration, base de données de chacun et URL déployées.

## 7. Lancement en développement

Ouvrez un terminal par partie.

```bash
# API (TODO : vérifier les scripts du package.json)
cd backend
npm run start:dev

# Client
cd Frontend
npm run dev
```

Le client est servi sur `http://localhost:5173` (le port exact s’affiche dans le terminal, ligne `Local:`). L’API doit tourner en même temps, sinon les formulaires affichent une erreur de chargement.

## 8. Lancement en production

`TODO` : adapter à l’hébergement choisi.

1. Définir les variables d’environnement de production (`MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, etc.).
2. Dans MongoDB Atlas, autoriser seulement l’adresse du serveur de l’API et utiliser un utilisateur de base de données avec les droits minimaux.
3. Compiler et démarrer l’API :
   ```bash
   cd backend
   npm run build
   npm run start:prod
   ```
4. Compiler le client, puis déployer le dossier `Frontend/dist` :
   ```bash
   cd Frontend
   npm run build
   ```
5. Servir l’API et le client derrière un certificat SSL (HTTPS).
6. Vérifier que le planificateur de la collecte est actif (section 10).

**URL déployées :** client `TODO`, API `TODO`, Swagger `TODO`.

**Comptes de démonstration :** `TODO` : fournir un compte utilisateur et un compte administrateur à l’enseignante par un canal sécurisé, pas dans ce fichier.

## 9. Utilisation de l’API

- **Version :** toutes les routes commencent par `/api/v1`.
- **Documentation interactive (Swagger / OpenAPI) :** `TODO` : URL, par exemple `/api/docs`.
- **Collection Postman :** `TODO` : chemin du fichier dans le dépôt.
- **Authentification :** `POST /api/v1/auth/signin` renvoie un jeton JWT, à envoyer dans l’en-tête `Authorization: Bearer <jeton>`. Toute modification exige un jeton valide.
- **Rôles :** `utilisateur` et `administrateur`, vérifiés côté serveur.
- **Pagination et filtres :** faits côté serveur. `TODO` : noms des paramètres (par exemple `page`, `limit`).
- **Erreurs :** réponses structurées avec un code HTTP et un message clair.

Groupes de routes `TODO` : vérifier chaque ligne avec le code avant la remise

| Groupe | Préfixe | Accès |
|---|---|---|
| Authentification | `/api/v1/auth` | Public, sauf `whoami` |
| Utilisateurs et favoris | `/api/v1/user` | Utilisateur ou administrateur |
| Pilotes | `/api/v1/pilotes` | Public |
| Circuits | `/api/v1/circuits` | Public |
| Grands Prix | `/api/v1/grands-prix` | Public |
| Sessions | `/api/v1/sessions` | Public |
| Données calculées | `/api/v1/admin/...` | Administrateur |

Le détail de chaque route, avec exemples de requêtes, de réponses et codes de statut, est dans Swagger.

## 10. Collecte et traitement automatiques

- **Mode :** périodique.
- **Fréquence :** `TODO` (par exemple une fois par jour à une heure fixe).
- **Mécanisme :** `TODO` (par exemple tâche planifiée de l’API qui lance le programme Python, ou service séparé).
- **Gestion des échecs :** `TODO` : nouvelle tentative, journalisation, état de l’exécution enregistré dans la collection des exécutions du pipeline.
- **Lancement manuel :** l’administrateur peut lancer la collecte et le traitement depuis son tableau de bord, puis voir si l’opération a réussi ou échoué. `TODO` : route utilisée.
- **Questions d’analyse, méthode et limites :** `TODO` : renvoyer vers le rapport d’analyse.

## 11. Tests

`TODO` : vérifier les commandes.

```bash
cd Backend
npm run test          # tests unitaires et fonctionnels
npm run test:cov      # couverture (objectif : au moins 70 % du code serveur)
```

- **Sécurité :** `TODO` : scénarios couverts (accès sans jeton, mauvais rôle, entrées invalides, limitation de taux).
- **Charge :** `TODO` : outil utilisé, commande et emplacement du rapport.
- **Intégration client et déclenchement automatique :** `TODO`.
- **CI :** les tests sont lancés par GitHub Actions avant chaque déploiement. `TODO` : chemin du fichier de workflow dans `.github/workflows/`.

## 12. Origine du client

`TODO` : corriger cette section pour qu’elle décrive exactement ce qui s’est passé, car la remise l’exige.

- **Base du client :** `TODO` : projet réutilisé (lequel, par qui) ou client créé pour ce projet.
- **Éléments réutilisés :** `TODO` : par exemple la structure de la page de connexion et d’inscription d’un projet précédent de l’équipe.
- **Éléments générés avec l’aide d’une IA :** `TODO` : par exemple la liste des pilotes, la page de profil et la barre de navigation, avec les prompts et les corrections faites.
- **Adaptations réalisées :** `TODO` : branchement sur l’API de FormulaTrack, routes, gestion des erreurs, styles.

Le client appelle l’API OpenF1 directement pour remplir les menus de favoris (listes courtes de pilotes, de circuits et de courses). Les données volumineuses passent par l’API de FormulaTrack.

## 13. Équipe et crédits

Équipe : Aicha-Rym Souane, Nathan Lussier, Mikhael François, Dalia Amina Laifa, Ellyn Saint-Firmin.

Données : [OpenF1](https://openf1.org) et [MultiViewer](https://multiviewer.app). Projet réalisé pour Sarah Boumahrez, cours 420-514.