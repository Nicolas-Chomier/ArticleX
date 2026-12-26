import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { vi } from 'vitest';
import { closeDatabase } from './client';

let userData = '';

/** Dossier de données de l'app pendant un test, à donner à la fausse API d'Electron. */
export const getUserData = () => userData;

/** Tests seulement : dossier temporaire vide, où `openDatabase()` créera la base. */
export function createUserData(): void {
  vi.spyOn(console, 'log').mockImplementation(() => {}); // messages des migrations
  userData = fs.mkdtempSync(path.join(os.tmpdir(), 'articlex-test-'));
}

/** Ferme la base et supprime le dossier temporaire. */
export function removeUserData(): void {
  closeDatabase();
  fs.rmSync(userData, { recursive: true, force: true });
}
