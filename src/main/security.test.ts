import { session } from 'electron';
import { describe, expect, it, vi } from 'vitest';
import { applySessionSecurity } from './security';

vi.mock('electron', () => ({
  net: {},
  protocol: {},
  session: {
    defaultSession: { setPermissionRequestHandler: vi.fn(), setPermissionCheckHandler: vi.fn() },
  },
  shell: {},
}));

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
