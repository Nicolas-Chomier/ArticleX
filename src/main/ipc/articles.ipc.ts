import { IPC } from '../../shared/ipc';
import type { ArticleFilters } from '../../shared/types';
import { articlesService } from '../services/articles.service';
import { secureHandle } from './secure';

export function registerArticlesIpc(): void {
  secureHandle(IPC.articles.list, (_event, filters: ArticleFilters, page: number) =>
    articlesService.list(filters, page),
  );
}
