import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { closeDatabase, getDb, openDatabase } from './client';
import { migrations } from './migrations';
import { settingsRepo } from './repositories/settings.repo';

let userData: string;

// Hors d'Electron : la base est créée dans un dossier temporaire.
vi.mock('electron', () => ({ app: { getPath: () => userData } }));

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  userData = fs.mkdtempSync(path.join(os.tmpdir(), 'db-test-'));
});

afterEach(() => {
  closeDatabase();
  fs.rmSync(userData, { recursive: true, force: true });
});

describe('base de données', () => {
  it('conserve les données après réouverture, sans rejouer les migrations', () => {
    openDatabase();
    settingsRepo.save('cle', 'valeur');
    closeDatabase();
    openDatabase();

    expect(settingsRepo.find('cle')).toBe('valeur');
    expect(getDb().pragma('user_version', { simple: true })).toBe(migrations.at(-1)?.version);
  });

  it('signale un fichier illisible', () => {
    fs.writeFileSync(path.join(userData, 'app.db'), 'pas une base '.repeat(500));
    expect(() => openDatabase()).toThrow('file is not a database');
  });
});
