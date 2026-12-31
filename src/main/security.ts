import { session, shell, type WebFrameMain } from 'electron';
import {
  ALLOWED_EXTERNAL_DOMAINS,
  ALLOWED_EXTERNAL_ORIGINS,
  ALLOWED_PERMISSIONS,
} from './constants';
import { APP_HOST, APP_SCHEME } from './protocol';

/** Vrai si la frame est l'UI de l'app (serveur Vite en dev, app:// en prod). */
export function isTrustedFrame(frame: WebFrameMain | null | undefined): boolean {
  if (!frame) return false;
  try {
    const url = new URL(frame.url);
    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
      return url.origin === new URL(MAIN_WINDOW_VITE_DEV_SERVER_URL).origin;
    }
    return url.protocol === `${APP_SCHEME}:` && url.host === APP_HOST;
  } catch {
    return false;
  }
}

/** Vrai si l'URL est en https et vient d'un site autorisé. */
function isAllowedUrl({ protocol, origin, hostname }: URL): boolean {
  return (
    protocol === 'https:' &&
    (ALLOWED_EXTERNAL_ORIGINS.includes(origin) ||
      ALLOWED_EXTERNAL_DOMAINS.some((domain) => hostname.endsWith(`.${domain}`)))
  );
}

/** Ouvre une URL dans le navigateur seulement si elle est en https et autorisée. */
export function openExternalSafely(url: string): void {
  try {
    if (isAllowedUrl(new URL(url))) void shell.openExternal(url);
  } catch {
    // URL invalide : ignorée.
  }
}

/** Refuse les permissions (caméra, micro, notifications, géolocalisation…), sauf ALLOWED_PERMISSIONS. */
export function applySessionSecurity(): void {
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((_webContents, permission, callback) =>
    callback(ALLOWED_PERMISSIONS.includes(permission)),
  );
  ses.setPermissionCheckHandler((_webContents, permission) =>
    ALLOWED_PERMISSIONS.includes(permission),
  );
}
