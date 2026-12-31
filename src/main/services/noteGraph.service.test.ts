import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openDatabase } from '../db/client';
import { createUserData, getUserData, removeUserData } from '../db/testUserData';
import { aiService } from './ai.service';
import { noteGraphService } from './noteGraph.service';
import { notesService } from './notes.service';

// Hors d'Electron : la base est créée dans un dossier temporaire.
vi.mock('electron', () => ({ app: { getPath: () => getUserData() } }));

const complete = vi.spyOn(aiService, 'complete');
const answerWith = (...notes: object[]) => complete.mockResolvedValue(JSON.stringify({ notes }));
const addNotes = (...titles: string[]) =>
  titles.forEach((title) => notesService.add({ title, content: `Contenu ${title}` }));
const getGroup = (id: number) => noteGraphService.get().notes.find((n) => n.id === id)?.group;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2026-12-31T10:00:00Z') });
  complete.mockReset();
  createUserData();
  openDatabase();
});

afterEach(() => {
  removeUserData();
  vi.useRealTimers();
});

describe('noteGraphService', () => {
  it('enregistre les groupes, les couleurs et les liens', async () => {
    addNotes('A', 'B');
    answerWith(
      { id: 1, group: 'Agents', hue: 30, links: [{ id: 2, reason: 'Même idée.' }] },
      { id: 2, group: 'agents', hue: 200, links: [{ id: 1, reason: 'En double.' }] },
    );
    expect(noteGraphService.get().pendingCount).toBe(2);
    await noteGraphService.analyze();

    const graph = noteGraphService.get();
    expect(graph.pendingCount).toBe(0);
    expect(graph.links).toEqual([{ sourceId: 1, targetId: 2, reason: 'Même idée.' }]);
    expect(getGroup(1)).toEqual({ id: expect.any(Number), name: 'Agents', hue: 30 });
    expect(getGroup(2)).toEqual(getGroup(1));
  });

  it("n'appelle pas l'IA s'il n'y a rien de nouveau", async () => {
    await noteGraphService.analyze();
    expect(complete).not.toHaveBeenCalled();
  });

  it('relit seulement la fiche modifiée, sans changer la couleur du groupe', async () => {
    addNotes('A', 'B');
    answerWith(
      { id: 1, group: 'Agents', hue: 30, links: [{ id: 2, reason: 'Avant.' }] },
      { id: 2, group: 'Cuisine', hue: 100, links: [] },
    );
    await noteGraphService.analyze();

    vi.setSystemTime(Date.now() + 1);
    notesService.update(1, { title: 'A2', content: '' });
    expect(noteGraphService.get().pendingCount).toBe(1);
    answerWith({ id: 1, group: 'Agents', hue: 300, links: [] });
    await noteGraphService.analyze();

    const prompt = JSON.parse(complete.mock.lastCall![0].prompt);
    expect(prompt.new_notes.map((n: { id: number }) => n.id)).toEqual([1]);
    expect(prompt.existing_groups).toContainEqual({ name: 'Agents', hue: 30 });
    expect(getGroup(1)?.hue).toBe(30);
    expect(noteGraphService.get().links).toEqual([]);
  });

  it('ignore les réponses fantaisistes', async () => {
    addNotes('A', 'B');
    answerWith(
      {
        id: 1,
        group: '  Agents \n IA ',
        hue: 'rouge',
        links: [
          { id: 1, reason: 'Elle-même' },
          { id: 99, reason: 'Inconnue' },
          { id: 2, reason: '' },
          null,
        ],
      },
      { id: 42, group: 'Autre', hue: 1, links: [] },
    );
    await noteGraphService.analyze();
    expect(noteGraphService.get().links).toEqual([]);
    expect(getGroup(1)).toMatchObject({ name: 'Agents IA', hue: 0 });
    expect(getGroup(2)).toBeNull();
    expect(noteGraphService.get().pendingCount).toBe(1);
  });

  it.each<[string, string, string]>([
    ['sans JSON', 'Désolé', 'illisible'],
    ['JSON inattendu', '{}', 'illisible'],
    ['aucune fiche', '{"notes":[]}', 'aucune fiche'],
  ])('signale une réponse %s sans rien enregistrer', async (_cas, answer, message) => {
    addNotes('A');
    complete.mockResolvedValue(answer);
    await expect(noteGraphService.analyze()).rejects.toThrow(message);
    expect(getGroup(1)).toBeNull();
  });

  it('lit un JSON entouré de texte', async () => {
    addNotes('A');
    complete.mockResolvedValue(
      'Voici :\n```json\n{"notes":[{"id":1,"group":"Idées","hue":10,"links":[]}]}\n```',
    );
    await noteGraphService.analyze();
    expect(getGroup(1)?.name).toBe('Idées');
  });

  it('garde les fiches et réessaie après une panne', async () => {
    addNotes('A');
    complete.mockRejectedValueOnce(new Error('Panne'));
    await expect(noteGraphService.analyze()).rejects.toThrow('Panne');
    answerWith({ id: 1, group: 'Idées', hue: 10, links: [] });
    await noteGraphService.analyze();
    expect(getGroup(1)?.name).toBe('Idées');
  });

  it("n'appelle l'IA qu'une fois pour deux demandes simultanées", async () => {
    addNotes('A');
    answerWith({ id: 1, group: 'Idées', hue: 10, links: [] });
    await Promise.all([noteGraphService.analyze(), noteGraphService.analyze()]);
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('supporte une fiche supprimée et une autre modifiée pendant la lecture', async () => {
    addNotes('A', 'B');
    complete.mockImplementation(async () => {
      notesService.remove(1);
      vi.setSystemTime(Date.now() + 1);
      notesService.update(2, { title: 'B2', content: '' });
      return JSON.stringify({
        notes: [
          { id: 1, group: 'Perdu', hue: 10, links: [] },
          { id: 2, group: 'Idées', hue: 20, links: [{ id: 1, reason: 'Lien.' }] },
        ],
      });
    });
    await noteGraphService.analyze();
    expect(noteGraphService.get()).toMatchObject({
      notes: [{ id: 2, title: 'B2' }],
      links: [],
      pendingCount: 1,
    });
  });

  it('retire les liens avec la fiche supprimée', async () => {
    addNotes('A', 'B');
    answerWith(
      { id: 1, group: 'Idées', hue: 10, links: [{ id: 2, reason: 'Lien.' }] },
      { id: 2, group: 'Idées', hue: 10, links: [] },
    );
    await noteGraphService.analyze();
    notesService.remove(2);
    expect(noteGraphService.get().links).toEqual([]);
  });
});
