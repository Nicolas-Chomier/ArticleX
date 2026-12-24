import type Database from 'better-sqlite3';
import { migrations } from './migrations';

/**
 * Applique les migrations manquantes, chacune dans sa transaction.
 * La version courante du schéma est stockée nativement par SQLite (`PRAGMA user_version`).
 */
export function runMigrations(db: Database.Database): void {
  const current = db.pragma('user_version', { simple: true }) as number;

  const pending = migrations
    .filter((m) => m.version > current)
    .sort((a, b) => a.version - b.version);

  for (const migration of pending) {
    db.transaction(() => {
      db.exec(migration.sql);
      db.pragma(`user_version = ${migration.version}`);
    })();
    console.log(`[db] migration ${migration.version} (${migration.name}) appliquée`);
  }
}
