import { execFile } from 'node:child_process';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { claudeCode } from './claudeCode';

vi.mock('electron', () => ({ app: { getPath: () => 'userData' } }));
vi.mock('node:child_process', () => ({ execFile: vi.fn() }));

const execFileMock = vi.mocked(execFile);
const stdin = { on: vi.fn(), end: vi.fn() };

/** Fait répondre le faux programme `claude`. */
function answerWith(stdout: string | object, error: object | null = null) {
  const text = typeof stdout === 'string' ? stdout : JSON.stringify(stdout);
  execFileMock.mockImplementation(((...args: unknown[]) => {
    const callback = args.at(-1) as (error: object | null, stdout: string) => void;
    queueMicrotask(() => callback(error, text));
    return { stdin };
  }) as unknown as typeof execFile);
}

beforeEach(() => vi.clearAllMocks());

describe('claudeCode', () => {
  it('propose ses modèles si le compte est connecté', async () => {
    answerWith({ loggedIn: true });
    expect(await claudeCode.listModels()).toEqual(['haiku', 'sonnet', 'opus']);
  });

  it.each<[string, string | object, object | null, string]>([
    ['non connecté', { loggedIn: false }, { code: 1 }, 'claude auth login'],
    ['non installé', '', { code: 'ENOENT' }, 'introuvable'],
    ['trop lent', '', { killed: true }, 'trop de temps'],
    ['réponse illisible', 'oups', null, 'illisible'],
  ])('signale : %s', async (_cas, stdout, error, message) => {
    answerWith(stdout, error);
    await expect(claudeCode.listModels()).rejects.toThrow(message);
  });

  it('traduit sans outils, avec le texte hors des options', async () => {
    answerWith({ subtype: 'success', is_error: false, result: ' Bonjour\n' });
    expect(await claudeCode.translate('haiku', '--help Hello')).toBe('Bonjour');

    const args = execFileMock.mock.calls[0]![1] as string[];
    expect(args[args.indexOf('--tools') + 1]).toBe('');
    expect(args[args.indexOf('--model') + 1]).toBe('haiku');
    expect(args).not.toContain('--help Hello');
    expect(stdin.end).toHaveBeenCalledWith('--help Hello');
  });

  it('pose une question avec les consignes séparées du texte', async () => {
    answerWith({ subtype: 'success', is_error: false, result: '{}' });
    const request = { system: 'Range', prompt: 'Fiches', schema: {} };
    expect(await claudeCode.complete('haiku', request)).toBe('{}');

    const args = execFileMock.mock.calls[0]![1] as string[];
    expect(args[args.indexOf('--system-prompt') + 1]).toBe('Range');
    expect(stdin.end).toHaveBeenCalledWith('Fiches');
  });

  it.each<[string, object, string]>([
    [
      'erreur',
      { subtype: 'success', is_error: true, result: 'Limite atteinte' },
      'Limite atteinte',
    ],
    ['réponse vide', { subtype: 'success', is_error: false, result: '' }, 'incomplète'],
    ['réponse coupée', { subtype: 'error_max_turns', is_error: false }, 'incomplète'],
  ])('refuse la traduction : %s', async (_cas, stdout, message) => {
    answerWith(stdout);
    await expect(claudeCode.translate('haiku', 'Hello')).rejects.toThrow(message);
  });
});
