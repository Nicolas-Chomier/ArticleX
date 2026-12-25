import { registerAiIpc } from './ai.ipc';
import { registerArticlesIpc } from './articles.ipc';
import { registerFavoritesIpc } from './favorites.ipc';
import { registerWindowIpc } from './window.ipc';

/** Enregistre tous les handlers IPC (à appeler avant de créer la fenêtre). */
export function registerIpcHandlers(): void {
  registerWindowIpc();
  registerArticlesIpc();
  registerFavoritesIpc();
  registerAiIpc();
}
