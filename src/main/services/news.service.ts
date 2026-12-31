import { isNewsFeedId, NEWS_FEEDS, type NewsFeed, type NewsFeedId } from '../../shared/news';
import type { NewsItem } from '../../shared/types';
import { MAX_NEWS_PER_FEED, NEWS_TIMEOUT_MS } from '../constants';
import { parseRss } from './rss';

/** De la plus récente à la plus ancienne. Dates ISO en UTC : l'ordre alphabétique suffit. */
const sortByDate = (news: NewsItem[]) =>
  news.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

async function fetchFeed(feed: NewsFeed): Promise<NewsItem[]> {
  const response = await fetch(feed.url, { signal: AbortSignal.timeout(NEWS_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${feed.label} a répondu avec une erreur ${response.status}.`);
  return sortByDate(parseRss(await response.text(), feed)).slice(0, MAX_NEWS_PER_FEED);
}

export const newsService = {
  /** Actus des sites choisis, de la plus récente à la plus ancienne. Un site en panne est ignoré. */
  async list(feedIds: NewsFeedId[]): Promise<NewsItem[]> {
    if (!Array.isArray(feedIds) || !feedIds.length || !feedIds.every(isNewsFeedId)) {
      throw new Error('Sites invalides.');
    }

    const feeds = NEWS_FEEDS.filter(({ id }) => feedIds.includes(id));
    const results = await Promise.allSettled(feeds.map(fetchFeed));
    if (results.every(({ status }) => status === 'rejected')) {
      throw new Error("Aucun site d'actualité n'a répondu.");
    }

    const items = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
    const unique = new Map(items.map((item) => [item.url, item]));
    return sortByDate([...unique.values()]);
  },
};
