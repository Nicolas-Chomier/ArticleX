export interface Migration {
  /** Numéro strictement croissant, stocké dans `PRAGMA user_version`. */
  version: number;
  name: string;
  sql: string;
}

/**
 * Historique du schéma. Ne jamais modifier une migration déjà livrée :
 * ajouter une nouvelle entrée avec la version suivante.
 */
export const migrations: Migration[] = [
  {
    version: 1,
    name: 'create_users',
    sql: `
      CREATE TABLE users (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        name       TEXT    NOT NULL,
        email      TEXT    NOT NULL UNIQUE,
        created_at TEXT    NOT NULL DEFAULT (datetime('now'))
      );
    `,
  },
  {
    version: 2,
    name: 'create_favorites',
    // authors et categories : listes en JSON.
    sql: `
      CREATE TABLE favorites (
        id           TEXT PRIMARY KEY NOT NULL,
        title        TEXT NOT NULL,
        summary      TEXT NOT NULL,
        authors      TEXT NOT NULL,
        categories   TEXT NOT NULL,
        published_at TEXT NOT NULL,
        url          TEXT NOT NULL,
        pdf_url      TEXT NOT NULL,
        created_at   TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `,
  },
  {
    version: 3,
    name: 'create_settings',
    sql: `
      CREATE TABLE settings (
        key   TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `,
  },
  {
    version: 4,
    name: 'add_favorites_is_translated',
    // 1 : title et summary ont été remplacés par leur traduction française.
    sql: `
      ALTER TABLE favorites ADD COLUMN is_translated INTEGER NOT NULL DEFAULT 0;
    `,
  },
  {
    version: 5,
    name: 'create_news_favorites',
    // feed : site d'origine en JSON, pour garder le favori si le site est retiré de l'app.
    sql: `
      CREATE TABLE news_favorites (
        url          TEXT PRIMARY KEY NOT NULL,
        title        TEXT NOT NULL,
        summary      TEXT NOT NULL,
        feed         TEXT NOT NULL,
        published_at TEXT NOT NULL,
        created_at   TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `,
  },
];
