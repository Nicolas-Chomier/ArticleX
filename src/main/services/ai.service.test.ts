import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AiConnectorId } from '../../shared/ai';
import { closeDatabase, openDatabase } from '../db/client';
import { createUserData, getUserData, removeUserData } from '../db/testUserData';
import { aiService } from './ai.service';
import { claudeCode } from './ai/claudeCode';

// Hors d'Electron : la base est créée dans un dossier temporaire.
vi.mock('electron', () => ({ app: { getPath: () => getUserData() } }));

const fetchMock = vi.fn<typeof fetch>();
const respondWith = (...names: string[]) =>
  fetchMock.mockImplementation(async () =>
    Response.json({ models: names.map((name) => ({ name })) }),
  );

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  createUserData();
  openDatabase();
});

afterEach(() => {
  removeUserData();
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe('aiService', () => {
  it('liste les modèles installés dans Ollama', async () => {
    respondWith('a:4b', 'b:12b');
    expect(await aiService.getState('ollama')).toEqual({
      error: null,
      models: ['a:4b', 'b:12b'],
      selectedModel: null,
    });
    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://127.0.0.1:11434/api/tags');
  });

  it('conserve le dernier modèle choisi après réouverture de la base', async () => {
    respondWith('a:4b', 'b:12b');
    aiService.saveModel('ollama', 'a:4b');
    aiService.saveModel('ollama', 'b:12b');
    closeDatabase();
    openDatabase();
    expect((await aiService.getState('ollama')).selectedModel).toBe('b:12b');
  });

  it('ne garde connectée que la dernière IA choisie', async () => {
    respondWith('a:4b');
    aiService.saveModel('ollama', 'a:4b');
    const translate = vi.spyOn(claudeCode, 'translate').mockResolvedValue('Bonjour');
    aiService.saveModel('claude-code', 'haiku');
    expect((await aiService.getState('ollama')).selectedModel).toBeNull();
    expect(await aiService.translate('Hello')).toBe('Bonjour');
    expect(translate).toHaveBeenCalledWith('haiku', 'Hello');

    aiService.saveModel('ollama', 'a:4b');
    expect((await aiService.getState('ollama')).selectedModel).toBe('a:4b');
    await aiService.translate('Hello').catch(() => {});
    expect(translate).toHaveBeenCalledTimes(1);
  });

  it("ignore le modèle choisi s'il n'est plus installé", async () => {
    respondWith('a:4b');
    aiService.saveModel('ollama', 'b:12b');
    expect((await aiService.getState('ollama')).selectedModel).toBeNull();
  });

  it('signale Ollama éteint sans oublier le modèle choisi', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    aiService.saveModel('ollama', 'a:4b');
    expect(await aiService.getState('ollama')).toEqual({
      error: "Ollama ne répond pas. Vérifie qu'il est lancé.",
      models: [],
      selectedModel: 'a:4b',
    });
  });

  it.each<[string, Response, string]>([
    ['erreur du serveur', new Response('', { status: 500 }), 'erreur 500'],
    ['réponse sans JSON', new Response('<html>'), 'illisible'],
    ['JSON inattendu', Response.json({}), 'illisible'],
  ])('signale : %s', async (_cas, response, message) => {
    fetchMock.mockResolvedValue(response);
    expect((await aiService.getState('ollama')).error).toContain(message);
  });

  it('traduit avec le modèle choisi', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ message: { content: ' Bonjour \n' }, done_reason: 'stop' }),
    );
    aiService.saveModel('ollama', 'a:4b');
    expect(await aiService.translate('Hello')).toBe('Bonjour');

    const [url, init] = fetchMock.mock.calls[0]!;
    const body = JSON.parse(init!.body as string);
    expect(url).toBe('http://127.0.0.1:11434/api/chat');
    expect(body.model).toBe('a:4b');
    expect(body.messages[0].content).toContain('Hello');
  });

  it('pose une question en imposant la forme de la réponse', async () => {
    fetchMock.mockResolvedValue(Response.json({ message: { content: '{}' }, done_reason: 'stop' }));
    aiService.saveModel('ollama', 'a:4b');
    const schema = { type: 'object' };
    expect(await aiService.complete({ system: 'Range', prompt: 'Fiches', schema })).toBe('{}');

    const body = JSON.parse(fetchMock.mock.calls[0]![1]!.body as string);
    expect(body.format).toEqual(schema);
    expect(body.messages).toEqual([
      { role: 'system', content: 'Range' },
      { role: 'user', content: 'Fiches' },
    ]);
  });

  it("refuse de traduire si aucun modèle n'est choisi", async () => {
    await expect(aiService.translate('Hello')).rejects.toThrow('Aucune IA connectée');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each<[string, Response, string]>([
    ['modèle absent', new Response('', { status: 404 }), "n'est pas installé"],
    ['erreur du serveur', new Response('', { status: 500 }), 'erreur 500'],
    [
      'traduction vide',
      Response.json({ message: { content: ' ' }, done_reason: 'stop' }),
      'incomplète',
    ],
    [
      'traduction coupée',
      Response.json({ message: { content: 'Bon' }, done_reason: 'length' }),
      'incomplète',
    ],
  ])('refuse la traduction : %s', async (_cas, response, message) => {
    fetchMock.mockResolvedValue(response);
    aiService.saveModel('ollama', 'a:4b');
    await expect(aiService.translate('Hello')).rejects.toThrow(message);
  });

  it('signale une traduction trop longue', async () => {
    fetchMock.mockRejectedValue(new DOMException('', 'TimeoutError'));
    aiService.saveModel('ollama', 'a:4b');
    await expect(aiService.translate('Hello')).rejects.toThrow('trop de temps');
  });

  it('refuse un connecteur inconnu', async () => {
    const id = 'toString' as AiConnectorId;
    await expect(aiService.getState(id)).rejects.toThrow('Connecteur inconnu');
    expect(() => aiService.saveModel(id, 'a:4b')).toThrow('Connecteur inconnu');
  });

  it.each<unknown>(['', '  ', null, 1])('refuse le modèle %j', (model) => {
    expect(() => aiService.saveModel('ollama', model as string)).toThrow('Modèle invalide');
  });
});
