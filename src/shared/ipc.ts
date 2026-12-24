import type { NewUser, User } from './types';

/**
 * Noms des canaux IPC : source unique, utilisée par le main et le preload.
 * Convention : `domaine:action`.
 */
export const IPC = {
  window: {
    minimize: 'window:minimize',
    toggleMaximize: 'window:toggle-maximize',
    close: 'window:close',
    maximizedChange: 'window:maximized-change',
  },
  users: {
    list: 'users:list',
    create: 'users:create',
    remove: 'users:remove',
  },
} as const;

/**
 * API exposée au renderer via `window.api` (cf. src/preload/index.ts).
 * C'est le seul point d'entrée du renderer vers le process principal.
 */
export interface Api {
  window: {
    minimize(): void;
    toggleMaximize(): void;
    close(): void;
    /** Appelé quand la fenêtre est agrandie ou restaurée. */
    onMaximizedChange(callback: (maximized: boolean) => void): void;
  };
  users: {
    list(): Promise<User[]>;
    create(input: NewUser): Promise<User>;
    remove(id: number): Promise<void>;
  };
}
