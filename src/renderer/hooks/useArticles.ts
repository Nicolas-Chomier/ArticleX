import { useInfiniteQuery } from '@tanstack/react-query';
import type { ArticleFilters } from '../../shared/types';
import { articlesQuery, mergePages } from '../lib/functions/articles';

/** Articles arXiv récents : renderer → window.api → IPC → service → arXiv. */
export function useArticles(filters: ArticleFilters) {
  return useInfiniteQuery({
    ...articlesQuery(filters),
    select: mergePages,
    enabled: filters.categories.length > 0,
  });
}
