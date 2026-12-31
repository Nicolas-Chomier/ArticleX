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
  {
    version: 6,
    name: 'create_notes',
    // notes : écrites par l'utilisateur. Les autres tables sont le travail de l'IA, recalculable.
    // note_updated_at : version de la fiche lue par l'IA. note_links : source_id < target_id.
    sql: `
      CREATE TABLE notes (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        title      TEXT NOT NULL,
        content    TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE note_groups (
        id   INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT    NOT NULL UNIQUE,
        hue  INTEGER NOT NULL
      );
      CREATE TABLE note_analyses (
        note_id         INTEGER PRIMARY KEY REFERENCES notes (id) ON DELETE CASCADE,
        group_id        INTEGER NOT NULL REFERENCES note_groups (id),
        note_updated_at TEXT    NOT NULL
      );
      CREATE TABLE note_links (
        source_id INTEGER NOT NULL REFERENCES notes (id) ON DELETE CASCADE,
        target_id INTEGER NOT NULL REFERENCES notes (id) ON DELETE CASCADE,
        reason    TEXT    NOT NULL,
        PRIMARY KEY (source_id, target_id),
        CHECK (source_id < target_id)
      );
    `,
  },
];
