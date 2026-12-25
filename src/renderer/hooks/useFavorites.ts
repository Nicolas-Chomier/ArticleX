import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Article } from '../../shared/types';
import { FAVORITES_KEY } from '../lib/constants/articles';

/** Favoris enregistrés en base : renderer → window.api → IPC → service → repository → SQLite. */
export function useFavorites() {
  const queryClient = useQueryClient();

  // networkMode 'always' : la base est locale, les favoris marchent aussi sans connexion.
  const { data: favorites, isError } = useQuery({
    queryKey: [FAVORITES_KEY],
    queryFn: () => window.api.favorites.list(),
    networkMode: 'always',
  });

  const isFavorite = (id: string) => favorites?.some((article) => article.id === id) ?? false;

  const { mutate: toggleFavorite } = useMutation({
    mutationFn: (article: Article) =>
      isFavorite(article.id)
        ? window.api.favorites.remove(article.id)
        : window.api.favorites.add(article),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [FAVORITES_KEY] }),
    networkMode: 'always',
  });

  return { favorites, isError, isFavorite, toggleFavorite };
}
