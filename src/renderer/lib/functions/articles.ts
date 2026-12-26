import { infiniteQueryOptions, type InfiniteData } from '@tanstack/react-query';
import type { ArticleFilters, ArticlesPage } from '../../../shared/types';
import { ARTICLES_CACHE_MS, ARTICLES_KEY } from '../constants/articles';

/** Regroupe les pages. Un article peut être sur deux pages si arXiv en publie entre deux appels. */
export function mergePages({ pages }: InfiniteData<ArticlesPage>) {
  const articles = new Map(pages.flatMap((page) => page.articles).map((a) => [a.id, a]));
  return { articles: [...articles.values()], total: pages[0].total };
}

/** Numéro de la page suivante, ou `undefined` si tout est chargé. */
function getNextPage(lastPage: ArticlesPage, pages: ArticlesPage[]): number | undefined {
  const loaded = pages.reduce((count, page) => count + page.articles.length, 0);
  return lastPage.articles.length > 0 && loaded < lastPage.total ? pages.length : undefined;
}

/** Requête partagée par la page Articles scientifiques (affichage) et les paramètres (rafraîchissement). */
export function articlesQuery(filters: ArticleFilters) {
  return infiniteQueryOptions({
    // Triés : cocher les mêmes cases dans un autre ordre réutilise le cache.
    queryKey: [
      ARTICLES_KEY,
      [...filters.categories].sort(),
      [...filters.keywords].sort(),
      filters.periodDays,
    ],
    queryFn: ({ pageParam }) => window.api.articles.list(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: getNextPage,
    staleTime: ARTICLES_CACHE_MS,
    gcTime: ARTICLES_CACHE_MS,
  });
}
