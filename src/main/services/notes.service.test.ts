import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Note, NoteInput } from '../../shared/notes';
import { closeDatabase, openDatabase } from '../db/client';
import { createUserData, getUserData, removeUserData } from '../db/testUserData';
import { notesService } from './notes.service';

// Hors d'Electron : la base est créée dans un dossier temporaire.
vi.mock('electron', () => ({ app: { getPath: () => getUserData() } }));

/** Avance l'horloge : chaque fiche a sa propre date. */
const nextMinute = () => vi.setSystemTime(Date.now() + 60_000);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2026-12-31T10:00:00Z') });
  createUserData();
  openDatabase();
});

afterEach(() => {
  removeUserData();
  vi.useRealTimers();
});

describe('notesService', () => {
  it('conserve une fiche après réouverture de la base', () => {
    notesService.add({ title: ' Prompt ', content: ' Résume\ncet article ' });
    closeDatabase();
    openDatabase();
    expect(notesService.list()).toEqual([
      {
        id: 1,
        title: 'Prompt',
        content: 'Résume\ncet article',
        createdAt: '2026-12-31T10:00:00.000Z',
        updatedAt: '2026-12-31T10:00:00.000Z',
      },
    ]);
  });

  it('prend la première ligne comme titre si le titre est vide', () => {
    notesService.add({ title: ' ', content: '\nPremière ligne\nSuite' });
    expect(notesService.list()[0]?.title).toBe('Première ligne');
  });

  it('remonte la fiche modifiée en premier', () => {
    notesService.add({ title: 'A', content: '' });
    nextMinute();
    notesService.add({ title: 'B', content: '' });
    nextMinute();
    notesService.update(1, { title: 'A2', content: 'x' });
    expect(notesService.list().map(({ title }) => title)).toEqual(['A2', 'B']);
  });

  it("ne change pas la date si rien n'est modifié", () => {
    notesService.add({ title: 'A', content: 'x' });
    const before = notesService.list();
    nextMinute();
    notesService.update(1, { title: 'A ', content: 'x' });
    expect(notesService.list()).toEqual(before);
  });

  it('supprime une fiche, puis la rétablit à l’identique', () => {
    notesService.add({ title: 'A', content: 'x' });
    const [note] = notesService.list();
    notesService.remove(1);
    expect(notesService.list()).toEqual([]);
    notesService.restore(note!);
    notesService.restore(note!);
    expect(notesService.list()).toEqual([note]);
  });

  it.each<[string, unknown, string]>([
    ['entrée vide', null, 'Fiche invalide'],
    ['contenu manquant', { title: 'A' }, 'Fiche invalide'],
    ['fiche vide', { title: ' ', content: '\n' }, 'Écris un titre'],
  ])('refuse : %s', (_cas, input, message) => {
    expect(() => notesService.add(input as NoteInput)).toThrow(message);
    expect(notesService.list()).toEqual([]);
  });

  it('refuse un identifiant ou une fiche invalide', () => {
    expect(() => notesService.remove('1' as unknown as number)).toThrow('Identifiant invalide');
    expect(() => notesService.update(9, { title: 'A', content: '' })).toThrow('introuvable');
    expect(() => notesService.restore({ id: 1, title: 'A', content: '' } as Note)).toThrow(
      'Fiche invalide',
    );
  });
});
