import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'node:path';
import { runMigrations } from './migrate';

let db: Database.Database | null = null;

/**
 * Ouvre la base SQLite dans le dossier de données de l'utilisateur
 * (%APPDATA%/<app> sous Windows). Le dossier de l'app est en lecture seule une fois packagé.
 */
export function openDatabase(): void {
  if (db) return;

  const file = path.join(app.getPath('userData'), 'app.db');
  db = new Database(file);
  db.pragma('journal_mode = WAL'); // lectures concurrentes + écritures plus rapides
  db.pragma('foreign_keys = ON'); // désactivées par défaut dans SQLite

  runMigrations(db);
}

export function getDb(): Database.Database {
  if (!db)
    throw new Error('Base de données non initialisée : appeler openDatabase() au démarrage.');
  return db;
}

export function closeDatabase(): void {
  db?.close();
  db = null;
}
