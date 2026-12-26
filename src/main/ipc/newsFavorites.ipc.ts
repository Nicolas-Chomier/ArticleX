import { IPC } from '../../shared/ipc';
import type { NewsItem } from '../../shared/types';
import { newsFavoritesService } from '../services/newsFavorites.service';
import { secureHandle } from './secure';

export function registerNewsFavoritesIpc(): void {
  secureHandle(IPC.newsFavorites.list, () => newsFavoritesService.list());
  secureHandle(IPC.newsFavorites.add, (_event, item: NewsItem) => newsFavoritesService.add(item));
  secureHandle(IPC.newsFavorites.remove, (_event, url: string) => newsFavoritesService.remove(url));
}
