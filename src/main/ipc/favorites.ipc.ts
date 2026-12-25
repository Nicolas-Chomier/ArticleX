import { IPC } from '../../shared/ipc';
import type { Article } from '../../shared/types';
import { favoritesService } from '../services/favorites.service';
import { secureHandle } from './secure';

export function registerFavoritesIpc(): void {
  secureHandle(IPC.favorites.list, () => favoritesService.list());
  secureHandle(IPC.favorites.add, (_event, article: Article) => favoritesService.add(article));
  secureHandle(IPC.favorites.remove, (_event, id: string) => favoritesService.remove(id));
  secureHandle(IPC.favorites.translate, (_event, id: string) => favoritesService.translate(id));
}
