import { NEWS_FEEDS, type NewsFeedId } from '../../../shared/news';

/** Tous les sites sont cochés au départ. */
export const DEFAULT_NEWS_FEEDS: NewsFeedId[] = NEWS_FEEDS.map(({ id }) => id);

/** Durée pendant laquelle les flux RSS ne sont pas retéléchargés. */
export const NEWS_CACHE_MS = 15 * 60 * 1000;

/** Clés du cache TanStack Query. */
export const NEWS_KEY = 'news';
export const NEWS_FAVORITES_KEY = 'news-favorites';
