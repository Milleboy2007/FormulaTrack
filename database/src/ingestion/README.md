# FormulaTrack — ingestion OpenF1 (style CampusRate / TP 420-514)

## Pourquoi ce dossier ?

Ton ancien projet **CampusRate** utilise TypeScript, NestJS, DTO, services, contrôleurs et MongoDB/Mongoose. Cette version suit les mêmes principes : fonctions courtes avec une responsabilité, validation des données, connexion séparée, noms de champs `camelCase`, gestion d'erreurs et aucune connexion secrète dans le code.

**Différence importante** : ici, il s'agit d'un script d'ingestion **exécuté en ligne de commande**, pas d'un contrôleur REST. Les routes `/api/v1/...` seront réalisées dans le backend NestJS; on ne les crée pas dans le dossier `database`.

## Installer dans ton projet GitHub

1. Dans la branche `feature/database`, ajouter `database/src/ingestion/ingest-all.ts` (sans remplacer les schémas existants).
2. Ouvrir le terminal dans `database/`.
3. Exécuter `npm install`, puis `npm install mongoose reflect-metadata`, et `npm install -D tsx`.
4. Dans `database/.env`, définir `DATABASE_URI` (ne jamais pousser `.env`).
5. Test sans écriture : `npx tsx src/ingestion/ingest-all.ts --year=2025`.
6. Test d'écriture, sur une **base de développement** après vérification : `npx tsx src/ingestion/ingest-all.ts --year=2025 --write`.
7. Toute la saison (plusieurs requêtes) : `npx tsx src/ingestion/ingest-all.ts --year=2025 --all --write`.

## Données importées

- `/meetings` → `grandprixes` et `circuits` + `bronze_openf1_meetings`
- `/sessions` → `sessions` + `bronze_openf1_sessions`
- `/drivers` → `drivers` + `bronze_openf1_drivers`

La collection exacte est déterminée par Mongoose; vérifier les noms réels dans Atlas.

## Liens avec la structure enseignée dans CampusRate

| CampusRate (API REST) | FormulaTrack (ingestion) |
|---|---|
| Controller HTTP | `main()` dans un script CLI |
| Service / logique métier | `importer()`, conversion et vérification |
| Repository / modèle Mongoose | modèles `GrandPrix`, `Circuit`, `Session`, `Driver` |
| DTO + validation | filtrage et conversion des champs OpenF1 |
| Erreurs HTTP | erreurs affichées dans le terminal avec code de sortie |
| MongoDB | même approche `Mongoose`, `upsert`, index uniques |

## Limites importantes

- Il ne s'agit **pas** d'un pipeline Bronze/Silver/Gold complet : cette étape ne récupère que 4 familles de données.
- Le schéma `DriverSeason` stocke **une seule équipe par année**. Si un pilote change d'écurie pendant la saison, le script signale le problème; il faudra convenir avec l'équipe de la solution (historique des équipes ou choix de la dernière équipe).
- Les données « Bronze » ici sont une copie des réponses OpenF1; documenter les identifiants uniques et la provenance.
- Les données manquantes ne sont pas inventées : si une session n'a pas de date de fin, elle peut apparaître en Bronze mais pas encore en collection `sessions` avec le schéma actuel.
- Cette étape n'a pas été testée sur votre MongoDB réelle; vérifier d'abord en mode test, puis sur une base de développement.
- Le cours 420-514 peut imposer davantage d'exigences. Le site de notes de cours n'a pas pu être vérifié intégralement. Les principes cités ici proviennent du projet CampusRate (TP1/TP2) déjà réalisé.

## Étapes suivantes

Récupérer `laps`, `stints`, `session_result`, `position`, `pit`, `weather`, `car_data`, puis faire le nettoyage Silver et les agrégations Gold en Python. Prévoir également l'automatisation et l'historique des traitements.
