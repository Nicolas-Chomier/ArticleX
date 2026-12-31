import { session, shell } from 'electron';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applySessionSecurity, openExternalSafely } from './security';

vi.mock('electron', () => ({
  net: {},
  protocol: {},
  session: {
    defaultSession: { setPermissionRequestHandler: vi.fn(), setPermissionCheckHandler: vi.fn() },
  },
  shell: { openExternal: vi.fn() },
}));

beforeEach(() => vi.mocked(shell.openExternal).mockReset());

describe('openExternalSafely', () => {
  it.each([
    'https://arxiv.org/abs/2512.00001',
    'https://openai.com/index/actu',
    'https://intelligence-artificielle.developpez.com/actu/1',
    'https://securite.developpez.com/actu/2',
  ])('ouvre : %s', (url) => {
    openExternalSafely(url);
    expect(shell.openExternal).toHaveBeenCalledWith(url);
  });

  it.each([
    'http://securite.developpez.com/actu/2',
    'https://faux-developpez.com',
    'https://developpez.com.site.test',
    'https://site.test',
    'pas une url',
  ])('refuse : %s', (url) => {
    openExternalSafely(url);
    expect(shell.openExternal).not.toHaveBeenCalled();
  });
});

describe('applySessionSecurity', () => {
  it.each([
    ['clipboard-sanitized-write', true],
    ['clipboard-read', false],
    ['media', false],
    ['geolocation', false],
    ['notifications', false],
  ])('%s : %s', (permission, isAllowed) => {
    applySessionSecurity();
    const { setPermissionRequestHandler, setPermissionCheckHandler } = session.defaultSession;
    const request = vi.mocked(setPermissionRequestHandler).mock.lastCall![0]!;
    const check = vi.mocked(setPermissionCheckHandler).mock.lastCall![0]!;

    const callback = vi.fn();
    request({} as never, permission as never, callback, {} as never);
    expect(callback).toHaveBeenCalledWith(isAllowed);
    expect(check(null, permission as never, '', {} as never)).toBe(isAllowed);
  });
});
