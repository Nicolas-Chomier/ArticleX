import type { NewsItem } from '../../shared/types';
import { NEWS_FAVORITES_KEY } from '../lib/constants/news';
import { useFavoriteList } from './useFavoriteList';

/** Actus en favori. */
export function useNewsFavorites() {
  return useFavoriteList<NewsItem>(
    NEWS_FAVORITES_KEY,
    window.api.newsFavorites,
    (item) => item.url,
  );
}
