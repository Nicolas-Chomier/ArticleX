import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewsItem } from '../../shared/types';
import { NEWS_FAVORITES_KEY } from '../lib/constants/news';

/** Actus en favori, enregistrées en base comme les articles (cf. useFavorites). */
export function useNewsFavorites() {
  const queryClient = useQueryClient();

  // networkMode 'always' : la base est locale, les favoris marchent aussi sans connexion.
  const { data: newsFavorites, isError } = useQuery({
    queryKey: [NEWS_FAVORITES_KEY],
    queryFn: () => window.api.newsFavorites.list(),
    networkMode: 'always',
  });

  const isNewsFavorite = (url: string) => newsFavorites?.some((item) => item.url === url) ?? false;

  const { mutate: toggleNewsFavorite } = useMutation({
    mutationFn: (item: NewsItem) =>
      isNewsFavorite(item.url)
        ? window.api.newsFavorites.remove(item.url)
        : window.api.newsFavorites.add(item),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [NEWS_FAVORITES_KEY] }),
    networkMode: 'always',
  });

  return { newsFavorites, isError, isNewsFavorite, toggleNewsFavorite };
}
