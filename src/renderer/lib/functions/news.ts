import { isNewsFeedId, type NewsFeedId } from '../../../shared/news';
import { DEFAULT_NEWS_FEEDS } from '../constants/news';
import { STORAGE_KEYS } from '../constants/storage';
import { readList, writeList } from './storage';

/** Sites d'actualité choisis dans les paramètres, sinon tous. */
export function getNewsFeeds(): NewsFeedId[] {
  return readList(STORAGE_KEYS.newsFeeds, isNewsFeedId, DEFAULT_NEWS_FEEDS);
}

export function setNewsFeeds(feedIds: NewsFeedId[]): void {
  writeList(STORAGE_KEYS.newsFeeds, feedIds);
}
