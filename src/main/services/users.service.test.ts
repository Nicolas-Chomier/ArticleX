import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NewUser } from '../../shared/types';
import { closeDatabase, getDb, openDatabase } from '../db/client';
import { usersService } from './users.service';

let userData: string;

// Hors d'Electron : la base est créée dans un dossier temporaire.
vi.mock('electron', () => ({ app: { getPath: () => userData } }));

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  userData = fs.mkdtempSync(path.join(os.tmpdir(), 'boilerplate-test-'));
});

afterEach(() => {
  closeDatabase();
  fs.rmSync(userData, { recursive: true, force: true });
});

describe('base de données', () => {
  it('conserve les données après réouverture, sans rejouer les migrations', () => {
    openDatabase();
    usersService.create({ name: 'Ada', email: 'ada@test.fr' });
    closeDatabase();
    openDatabase();

    expect(usersService.list()).toHaveLength(1);
    expect(getDb().pragma('user_version', { simple: true })).toBe(1);
  });

  it('signale un fichier illisible', () => {
    fs.writeFileSync(path.join(userData, 'app.db'), 'pas une base '.repeat(500));
    expect(() => openDatabase()).toThrow('file is not a database');
  });
});

describe('usersService', () => {
  beforeEach(() => openDatabase());

  it('nettoie, crée puis supprime un utilisateur', () => {
    const user = usersService.create({ name: ' Ada ', email: ' ADA@Test.fr ' });
    expect(user).toMatchObject({ name: 'Ada', email: 'ada@test.fr' });

    usersService.remove(user.id);
    expect(usersService.list()).toEqual([]);
  });

  it('refuse un email déjà utilisé', () => {
    usersService.create({ name: 'Ada', email: 'ada@test.fr' });
    expect(() => usersService.create({ name: 'Bob', email: 'ADA@test.fr' })).toThrow('existe déjà');
  });

  it('accepte un nom de 100 caractères', () => {
    expect(usersService.create({ name: 'x'.repeat(100), email: 'a@b.fr' }).name).toHaveLength(100);
  });

  it.each<[string, unknown, string]>([
    ['entrée vide', null, 'Le nom est obligatoire'],
    ['nom trop long', { name: 'x'.repeat(101), email: 'a@b.fr' }, 'limité à 100'],
    ['email invalide', { name: 'Ada', email: 'ada' }, 'Email invalide'],
    ['email trop long', { name: 'Ada', email: `${'x'.repeat(250)}@b.fr` }, 'Email invalide'],
  ])('refuse : %s', (_cas, input, message) => {
    expect(() => usersService.create(input as NewUser)).toThrow(message);
    expect(usersService.list()).toEqual([]);
  });

  it('refuse un identifiant invalide', () => {
    expect(() => usersService.remove('1' as unknown as number)).toThrow('Identifiant invalide');
  });
});
