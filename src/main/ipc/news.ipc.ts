import { IPC } from '../../shared/ipc';
import type { NewsFeedId } from '../../shared/news';
import { newsService } from '../services/news.service';
import { secureHandle } from './secure';

export function registerNewsIpc(): void {
  secureHandle(IPC.news.list, (_event, feedIds: NewsFeedId[]) => newsService.list(feedIds));
}
