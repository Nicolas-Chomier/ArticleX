# Boilerplate Electron

Electron + React + TypeScript, avec SQLite.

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

| Fichier                    | Rôle                                                  |
| -------------------------- | ----------------------------------------------------- |
| `package.json`             | Dépendances et scripts                                |
| `forge.config.mts`         | Packaging (installeur, sécurité, modules natifs)      |
| `vite.main.config.mts`     | Build du process principal                            |
| `vite.preload.config.mts`  | Build du preload                                      |
| `vite.renderer.config.mts` | Build de l'interface React + règles de sécurité (CSP) |
| `tsconfig.json`            | Configuration TypeScript                              |
| `index.html`               | Page HTML qui charge l'interface                      |
| `eslint.config.mjs`        | Règles ESLint                                         |
| `.prettierrc.json`         | Règles de formatage Prettier                          |
| `assets/`                  | Icône de l'app (`icon.svg` = source, `icon.ico`)      |

macOS demande en plus un fichier `assets/icon.icns`.

`package.json` contient deux TypeScript : `@typescript/native` (version 7, commande `tsc`) et
`typescript` (version 6), nécessaire à `typescript-eslint` qui ne gère pas encore la version 7.

### `src/main/` : process principal (Node.js)

| Fichier                         | Rôle                                            |
| ------------------------------- | ----------------------------------------------- |
| `index.ts`                      | Démarre l'app, la base et la fenêtre            |
| `window.ts`                     | Crée la fenêtre (transparente, sans cadre)      |
| `protocol.ts`                   | Sert l'interface via `app://` en production     |
| `security.ts`                   | Permissions refusées, liens externes autorisés  |
| `ipc/secure.ts`                 | Vérifie que chaque message IPC vient de l'app   |
| `ipc/index.ts`                  | Enregistre tous les handlers IPC                |
| `ipc/window.ipc.ts`             | Réduire / agrandir / fermer la fenêtre          |
| `ipc/users.ipc.ts`              | Expose le CRUD des utilisateurs                 |
| `services/users.service.ts`     | Valide les données avant d'écrire en base       |
| `db/client.ts`                  | Ouvre et ferme la base SQLite                   |
| `db/migrations.ts`              | Liste des changements du schéma SQL             |
| `db/migrate.ts`                 | Applique les migrations manquantes au démarrage |
| `db/repositories/users.repo.ts` | Requêtes SQL de la table `users`                |

### `src/preload/` : pont sécurisé

| Fichier    | Rôle                                               |
| ---------- | -------------------------------------------------- |
| `index.ts` | Expose `window.api` à l'interface, et rien d'autre |

### `src/shared/` : code commun

| Fichier    | Rôle                                        |
| ---------- | ------------------------------------------- |
| `ipc.ts`   | Noms des canaux IPC et type de `window.api` |
| `types.ts` | Types métier (`User`, `NewUser`)            |

### `src/renderer/` : interface React

| Fichier                | Rôle                                                |
| ---------------------- | --------------------------------------------------- |
| `main.tsx`             | Point d'entrée React (Query + Router)               |
| `router.tsx`           | Déclaration des routes (hash router)                |
| `layouts/RootLayout/`  | Cadre de l'app : barre de titre, menu, page         |
| `pages/Home/`          | Page d'accueil (vide)                               |
| `pages/Settings/`      | Page paramètres (vide)                              |
| `pages/NotFound/`      | Page 404                                            |
| `pages/Error/`         | Page affichée en cas d'erreur                       |
| `components/TitleBar/` | Barre de titre custom (déplacement + boutons)       |
| `components/Button/`   | Bouton réutilisable                                 |
| `hooks/useUsers.ts`    | Exemple : lit / ajoute / supprime des users via IPC |
| `lib/queryClient.ts`   | Configuration de TanStack Query                     |
| `styles/variables.css` | Couleurs, rayons, thème clair/sombre                |
| `styles/global.css`    | Styles de base                                      |
| `types/global.d.ts`    | Typage de `window.api`                              |

Chaque composant ou page a son `*.module.css` (CSS Modules).
Une seule classe par élément, qui l'identifie ; les états et variantes sont gérés dans le CSS.

### Flux d'une donnée SQLite

```
hook → window.api → IPC → service → repository → SQLite
```

## Sécurité

- Domaines appelables en HTTP : `API_ORIGINS` dans `vite.renderer.config.mts`.
- Domaines ouvrables dans le navigateur : `ALLOWED_EXTERNAL_ORIGINS` dans `src/main/security.ts`.
- Nouveaux handlers IPC : utiliser `secureHandle` / `secureOn` (`src/main/ipc/secure.ts`), jamais `ipcMain` directement.

## Dépendances principales

| Dépendance     | Rôle                         | Doc                                                                |
| -------------- | ---------------------------- | ------------------------------------------------------------------ |
| Electron       | App desktop                  | https://www.electronjs.org/docs/latest                             |
| Electron Forge | Lancement, build, installeur | https://www.electronforge.io                                       |
| Vite           | Bundler + hot reload         | https://vite.dev/guide                                             |
| React          | Interface                    | https://react.dev                                                  |
| TypeScript     | Typage                       | https://www.typescriptlang.org/docs                                |
| React Router   | Navigation entre pages       | https://reactrouter.com                                            |
| TanStack Query | Requêtes, cache, chargement  | https://tanstack.com/query/latest/docs/framework/react/overview    |
| better-sqlite3 | Base de données SQLite       | https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md |
