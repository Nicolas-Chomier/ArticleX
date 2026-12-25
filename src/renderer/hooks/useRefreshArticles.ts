import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ArticleFilters } from '../../shared/types';
import { articlesQuery } from '../lib/functions/articles';
import { ARTICLES_KEY } from '../lib/constants/articles';

/** Rappelle arXiv sans attendre la fin du cache. En cas d'échec, les anciens articles sont gardés. */
export function useRefreshArticles(filters: ArticleFilters) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      // Les articles des autres filtres seront rechargés à leur prochain affichage.
      await queryClient.invalidateQueries({ queryKey: [ARTICLES_KEY], refetchType: 'none' });
      // Seulement la première page : les suivantes reviennent avec « Charger plus ».
      await queryClient.infiniteQuery({
        ...articlesQuery(filters),
        staleTime: 0,
        pages: 1,
      });
    },
  });
}
