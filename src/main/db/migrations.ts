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
];
