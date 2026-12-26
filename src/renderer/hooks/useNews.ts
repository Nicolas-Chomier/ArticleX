import { useQuery } from '@tanstack/react-query';
import type { NewsFeedId } from '../../shared/news';
import { NEWS_CACHE_MS, NEWS_KEY } from '../lib/constants/news';
import { keepAiNews } from '../lib/functions/news';

/** Actus des sites choisis : renderer → window.api → IPC → service → sites. */
export function useNews(feedIds: NewsFeedId[], isAiOnly: boolean) {
  return useQuery({
    // Triés : cocher les mêmes cases dans un autre ordre réutilise le cache.
    queryKey: [NEWS_KEY, [...feedIds].sort()],
    queryFn: () => window.api.news.list(feedIds),
    // Filtré après le cache : cocher le filtre ne retélécharge rien.
    select: isAiOnly ? keepAiNews : undefined,
    enabled: feedIds.length > 0,
    // Sans connexion, la demande échoue avec un message au lieu de rester en attente.
    networkMode: 'always',
    staleTime: NEWS_CACHE_MS,
    gcTime: NEWS_CACHE_MS,
  });
}
