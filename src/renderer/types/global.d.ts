import type { Api } from '../../shared/ipc';

declare global {
  interface Window {
    /** API exposée par le preload (src/preload/index.ts). */
    api: Api;
  }
}

export {};
