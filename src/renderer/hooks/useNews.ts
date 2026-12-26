import { useQuery } from '@tanstack/react-query';
import type { NewsFeedId } from '../../shared/news';
import { NEWS_CACHE_MS, NEWS_KEY } from '../lib/constants/news';

/** Actus des sites choisis : renderer → window.api → IPC → service → sites. */
export function useNews(feedIds: NewsFeedId[]) {
  return useQuery({
    // Triés : cocher les mêmes cases dans un autre ordre réutilise le cache.
    queryKey: [NEWS_KEY, [...feedIds].sort()],
    queryFn: () => window.api.news.list(feedIds),
    enabled: feedIds.length > 0,
    staleTime: NEWS_CACHE_MS,
    gcTime: NEWS_CACHE_MS,
  });
}
