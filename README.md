# ArticleX

Electron + React + TypeScript, avec SQLite.

## Installer l'app (Windows)

1. Installe [Git](https://git-scm.com/downloads) et [Node.js](https://nodejs.org) (version 24 ou plus).
2. Ouvre PowerShell dans le dossier où tu veux garder l'app, puis lance ces commandes une par une :

   ```powershell
   git clone https://github.com/Nicolas-Chomier/ArticleX.git
   cd ArticleX
   npm.cmd install
   npx.cmd install-electron
   npm.cmd run package
   ```

3. Copie ce bloc en entier pour créer le raccourci sur le bureau :

   ```powershell
   $raccourci = (New-Object -ComObject WScript.Shell).CreateShortcut("$([Environment]::GetFolderPath('Desktop'))\ArticleX.lnk")
   $raccourci.TargetPath = "$PWD\node_modules\electron\dist\electron.exe"
   $raccourci.Arguments = "`"$PWD\out\ArticleX-win32-x64\resources\app.asar`""
   $raccourci.IconLocation = "$PWD\assets\icon.ico"
   $raccourci.Save()
   ```

4. Double-clique sur « ArticleX » sur le bureau.

Garde le dossier `ArticleX` à sa place : le raccourci en a besoin.

### Mettre à jour

Ferme l'app, puis dans le dossier `ArticleX` :

```powershell
git pull
npm.cmd install
npx.cmd install-electron
npm.cmd run package
```

### Pourquoi pas un installeur ?

`npm.cmd run make` en crée un dans `out\make`, mais il n'est pas signé : Windows peut le bloquer (Contrôle intelligent des applications).

## Commandes

```bash
npm start           # lancer en dev
npm run typecheck   # vérifier les types
npm test            # lancer les tests (Vitest)
npm run lint        # vérifier le code (ESLint)
npm run format      # formater le code (Prettier)
npm run make        # créer l'installeur (out/make/)
```

## Architecture

### Racine

| Fichier                    | Rôle                                                         |
| -------------------------- | ------------------------------------------------------------ |
| `package.json`             | Dépendances et scripts                                       |
| `forge.config.mts`         | Packaging (installeur, sécurité, modules natifs)             |
| `vite.main.config.mts`     | Build du process principal                                   |
| `vite.preload.config.mts`  | Build du preload                                             |
| `vite.renderer.config.mts` | Build de l'interface React + règles de sécurité (CSP)        |
| `tsconfig.json`            | Configuration TypeScript                                     |
| `index.html`               | Page HTML qui charge l'interface                             |
| `eslint.config.mjs`        | Règles ESLint                                                |
| `.prettierrc.json`         | Règles de formatage Prettier                                 |
| `assets/`                  | Icône : `icon.svg`, `icon-small.svg` (≤ 48 px) et `icon.ico` |

macOS demande en plus un fichier `assets/icon.icns`.

`package.json` contient deux TypeScript : `@typescript/native` (version 7, commande `tsc`) et
`typescript` (version 6), nécessaire à `typescript-eslint` qui ne gère pas encore la version 7.

### `src/main/` : process principal (Node.js)

| Fichier                                 | Rôle                                                       |
| --------------------------------------- | ---------------------------------------------------------- |
| `index.ts`                              | Démarre l'app, la base et la fenêtre                       |
| `window.ts`                             | Crée la fenêtre (transparente, sans cadre)                 |
| `constants.ts`                          | Constantes du process principal                            |
| `protocol.ts`                           | Sert l'interface via `app://` en production                |
| `security.ts`                           | Permissions refusées, liens externes autorisés             |
| `ipc/secure.ts`                         | Vérifie que chaque message IPC vient de l'app              |
| `ipc/index.ts`                          | Enregistre tous les handlers IPC                           |
| `ipc/window.ipc.ts`                     | Réduire / agrandir / fermer la fenêtre                     |
| `ipc/articles.ipc.ts`                   | Expose la liste des articles arXiv                         |
| `ipc/news.ipc.ts`                       | Expose la liste des actus                                  |
| `ipc/ai.ipc.ts`                         | Expose l'état des connecteurs IA et leur modèle            |
| `ipc/favorites.ipc.ts`                  | Expose la liste, l'ajout et le retrait des favoris         |
| `services/articles.service.ts`          | Valide la demande et renvoie les articles                  |
| `ipc/newsFavorites.ipc.ts`              | Expose la liste, l'ajout et le retrait des actus en favori |
| `services/newsFavorites.service.ts`     | Valide les actus en favori avant d'écrire en base          |
| `services/validation.ts`                | Vérifications communes des données reçues                  |
| `services/favorites.service.ts`         | Valide les favoris avant d'écrire en base                  |
| `services/arxiv.ts`                     | Appelle l'API arXiv et convertit le XML                    |
| `services/news.service.ts`              | Regroupe et trie les actus des flux RSS                    |
| `services/rss.ts`                       | Convertit un flux RSS en actus                             |
| `services/ai.service.ts`                | Valide la demande et choisit le connecteur IA              |
| `services/ai/ollama.ts`                 | Appelle l'API locale d'Ollama                              |
| `services/ai/claudeCode.ts`             | Lance Claude Code en ligne de commande                     |
| `services/ai/connectors.ts`             | Regroupe les connecteurs IA                                |
| `services/ai/types.ts`                  | Contrat commun aux connecteurs IA                          |
| `db/client.ts`                          | Ouvre et ferme la base SQLite                              |
| `db/migrations.ts`                      | Liste des changements du schéma SQL                        |
| `db/testUserData.ts`                    | Dossier temporaire pour les tests de la base               |
| `db/migrate.ts`                         | Applique les migrations manquantes au démarrage            |
| `db/repositories/favorites.repo.ts`     | Requêtes SQL de la table `favorites`                       |
| `db/repositories/newsFavorites.repo.ts` | Requêtes SQL de la table `news_favorites`                  |
| `db/repositories/settings.repo.ts`      | Requêtes SQL de la table `settings`                        |

### `src/preload/` : pont sécurisé

| Fichier    | Rôle                                               |
| ---------- | -------------------------------------------------- |
| `index.ts` | Expose `window.api` à l'interface, et rien d'autre |

### `src/shared/` : code commun

| Fichier         | Rôle                                        |
| --------------- | ------------------------------------------- |
| `ipc.ts`        | Noms des canaux IPC et type de `window.api` |
| `types.ts`      | Types métier (`Article`…)                   |
| `categories.ts` | Catégories arXiv proposées                  |
| `ai.ts`         | Connecteurs IA proposés                     |
| `keywords.ts`   | Mots-clés proposés                          |
| `news.ts`       | Sites d'actualité proposés                  |
| `period.ts`     | Limites et valeur par défaut de la période  |

### `src/renderer/` : interface React

| Fichier                         | Rôle                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------- |
| `main.tsx`                      | Point d'entrée React (Query + Router)                                         |
| `router.tsx`                    | Déclaration des routes (hash router)                                          |
| `layouts/RootLayout/`           | Cadre de l'app : barre de titre, menu, page                                   |
| `pages/Home/`                   | Page d'accueil : actualités des flux RSS                                      |
| `pages/Favorites/`              | Articles et actus favoris                                                     |
| `pages/ScientificArticles/`     | Articles scientifiques récents (arXiv)                                        |
| `pages/Settings/`               | Page paramètres : période, catégories, mots-clés, rafraîchissement, actus, IA |
| `pages/NotFound/`               | Page 404                                                                      |
| `pages/Error/`                  | Page affichée en cas d'erreur                                                 |
| `components/TitleBar/`          | Barre de titre custom (déplacement + boutons)                                 |
| `components/Button/`            | Bouton réutilisable                                                           |
| `components/ThemeToggle/`       | Bouton soleil / lune (mode nuit)                                              |
| `components/Page/`              | Mise en page commune : titre et contenu                                       |
| `components/Message/`           | Message centré : vide, chargement ou erreur                                   |
| `components/LoadError/`         | Échec d'un chargement, avec « Réessayer »                                     |
| `components/CardGrid/`          | Grille de cartes (articles et actus)                                          |
| `components/ArticleGrid/`       | Grille d'articles                                                             |
| `components/NewsGrid/`          | Grille d'actus                                                                |
| `components/ArticleCard/`       | Carte d'un article                                                            |
| `components/NewsCard/`          | Carte d'une actu                                                              |
| `components/AiConnectorCard/`   | Fiche d'un connecteur IA                                                      |
| `components/Section/`           | Section d'une page : titre et contenu                                         |
| `components/SettingsLink/`      | Lien vers les paramètres                                                      |
| `components/FavoriteButton/`    | Étoile ou poubelle d'une carte                                                |
| `components/TranslateButton/`   | Traduit un favori en français                                                 |
| `components/CheckboxPicker/`    | Liste de cases à cocher (Base UI)                                             |
| `components/SelectMenu/`        | Liste déroulante (Base UI)                                                    |
| `components/PeriodSlider/`      | Curseur de la période (Base UI)                                               |
| `hooks/useArticles.ts`          | Articles arXiv récents, page par page                                         |
| `hooks/useNews.ts`              | Actus des flux RSS                                                            |
| `hooks/useFavorites.ts`         | Lit / ajoute / retire les favoris en base                                     |
| `hooks/useFavoriteList.ts`      | Base commune des deux hooks de favoris                                        |
| `hooks/useNewsFavorites.ts`     | Lit / ajoute / retire les actus en favori                                     |
| `hooks/useAiConnector.ts`       | État d'un connecteur IA et choix du modèle                                    |
| `hooks/useTranslateFavorite.ts` | Traduit un favori et recharge la liste                                        |
| `hooks/useSetting.ts`           | Réglage mémorisé, base des hooks de choix                                     |
| `hooks/useCategories.ts`        | Catégories choisies                                                           |
| `hooks/useKeywords.ts`          | Mots-clés choisis                                                             |
| `hooks/useAiOnly.ts`            | Filtre « Seulement l'IA » des actus                                           |
| `hooks/useReadNews.ts`          | Actus déjà ouvertes                                                           |
| `hooks/useNewsFeeds.ts`         | Sites d'actualité choisis                                                     |
| `hooks/usePeriod.ts`            | Période choisie                                                               |
| `hooks/useTheme.ts`             | Mode nuit                                                                     |
| `hooks/useRefreshArticles.ts`   | Rappelle arXiv sans attendre le cache                                         |
| `lib/queryClient.ts`            | Configuration de TanStack Query                                               |
| `lib/functions/theme.ts`        | Mode nuit : lit, applique et mémorise le thème                                |
| `lib/functions/ai.ts`           | Texte de l'état d'un connecteur IA                                            |
| `lib/functions/errors.ts`       | Message lisible d'une erreur IPC                                              |
| `lib/functions/categories.ts`   | Lit et mémorise les catégories choisies                                       |
| `lib/functions/keywords.ts`     | Lit et mémorise les mots-clés choisis                                         |
| `lib/functions/news.ts`         | Sites choisis, filtre IA et actus lues                                        |
| `lib/functions/period.ts`       | Lit et mémorise la période choisie                                            |
| `lib/functions/storage.ts`      | Lecture et écriture de listes dans le localStorage                            |
| `lib/functions/articles.ts`     | Pagination des articles                                                       |
| `lib/functions/format.ts`       | Mise en forme des dates, des auteurs et de la période                         |
| `lib/constants/articles.ts`     | Auteurs affichés, durée et clé du cache                                       |
| `lib/constants/news.ts`         | Sites par défaut, mots du filtre IA, durée et clés du cache                   |
| `lib/constants/filters.ts`      | Catégories et mots-clés par défaut                                            |
| `lib/constants/ai.ts`           | Logos des IA et clé du cache                                                  |
| `lib/constants/icons.ts`        | Icônes partagées                                                              |
| `lib/constants/navigation.ts`   | Liens du menu                                                                 |
| `lib/constants/storage.ts`      | Clés du localStorage                                                          |
| `styles/variables.css`          | Couleurs, rayons, thème clair/sombre                                          |
| `styles/card.module.css`        | Style commun des cartes                                                       |
| `styles/global.css`             | Styles de base                                                                |
| `types/global.d.ts`             | Typage de `window.api` et des variables CSS                                   |

Chaque composant ou page a son `*.module.css` (CSS Modules).
Une seule classe par élément, qui l'identifie ; les états et variantes sont gérés dans le CSS.

### Flux d'une donnée SQLite

```
hook → window.api → IPC → service → repository → SQLite
```

## Sécurité

- Domaines appelables en HTTP : `API_ORIGINS` dans `vite.renderer.config.mts`.
- Sites d'actualité de l'accueil : `NEWS_FEEDS` dans `src/shared/news.ts` (leurs liens sont autorisés automatiquement).
- Domaines ouvrables dans le navigateur : `ALLOWED_EXTERNAL_ORIGINS` dans `src/main/constants.ts`.
- Nouveaux handlers IPC : utiliser `secureHandle` / `secureOn` (`src/main/ipc/secure.ts`), jamais `ipcMain` directement.

## Dépendances principales

| Dépendance      | Rôle                             | Doc                                                                |
| --------------- | -------------------------------- | ------------------------------------------------------------------ |
| Electron        | App desktop                      | https://www.electronjs.org/docs/latest                             |
| Electron Forge  | Lancement, build, installeur     | https://www.electronforge.io                                       |
| Vite            | Bundler + hot reload             | https://vite.dev/guide                                             |
| React           | Interface                        | https://react.dev                                                  |
| TypeScript      | Typage                           | https://www.typescriptlang.org/docs                                |
| React Router    | Navigation entre pages           | https://reactrouter.com                                            |
| TanStack Query  | Requêtes, cache, chargement      | https://tanstack.com/query/latest/docs/framework/react/overview    |
| better-sqlite3  | Base de données SQLite           | https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md |
| fast-xml-parser | Lecture du XML renvoyé par arXiv | https://github.com/NaturalIntelligence/fast-xml-parser             |
