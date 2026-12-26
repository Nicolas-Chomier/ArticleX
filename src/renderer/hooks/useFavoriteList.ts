import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

interface FavoritesApi<Item> {
  list(): Promise<Item[]>;
  add(item: Item): Promise<void>;
  remove(id: string): Promise<void>;
}

/**
 * Base commune des favoris (useFavorites, useNewsFavorites), enregistrés en base :
 * renderer → window.api → IPC → service → repository → SQLite.
 */
export function useFavoriteList<Item>(
  key: string,
  api: FavoritesApi<Item>,
  getId: (item: Item) => string,
) {
  const queryClient = useQueryClient();

  // networkMode 'always' : la base est locale, les favoris marchent aussi sans connexion.
  const { data: favorites, isError } = useQuery({
    queryKey: [key],
    queryFn: () => api.list(),
    networkMode: 'always',
  });

  const isFavorite = (id: string) => favorites?.some((item) => getId(item) === id) ?? false;

  const { mutate: toggleFavorite } = useMutation({
    mutationFn: (item: Item) => (isFavorite(getId(item)) ? api.remove(getId(item)) : api.add(item)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [key] }),
    networkMode: 'always',
  });

  return { favorites, isError, isFavorite, toggleFavorite };
}
