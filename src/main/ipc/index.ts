import { registerUsersIpc } from './users.ipc';
import { registerWindowIpc } from './window.ipc';

/** Enregistre tous les handlers IPC (à appeler avant de créer la fenêtre). */
export function registerIpcHandlers(): void {
  registerWindowIpc();
  registerUsersIpc();
}
