import { registerAiIpc } from './ai.ipc';
import { registerArticlesIpc } from './articles.ipc';
import { registerFavoritesIpc } from './favorites.ipc';
import { registerNewsIpc } from './news.ipc';
import { registerNewsFavoritesIpc } from './newsFavorites.ipc';
import { registerNotesIpc } from './notes.ipc';
import { registerWindowIpc } from './window.ipc';

/** Enregistre tous les handlers IPC (à appeler avant de créer la fenêtre). */
export function registerIpcHandlers(): void {
  registerWindowIpc();
  registerArticlesIpc();
  registerNewsIpc();
  registerFavoritesIpc();
  registerNewsFavoritesIpc();
  registerNotesIpc();
  registerAiIpc();
}
