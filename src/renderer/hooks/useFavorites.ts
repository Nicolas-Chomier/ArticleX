import type { Article } from '../../shared/types';
import { FAVORITES_KEY } from '../lib/constants/articles';
import { useFavoriteList } from './useFavoriteList';

/** Articles scientifiques en favori. */
export function useFavorites() {
  return useFavoriteList<Article>(FAVORITES_KEY, window.api.favorites, (article) => article.id);
}
