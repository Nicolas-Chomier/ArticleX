import { getNewsFeeds, setNewsFeeds } from '../lib/functions/news';
import { useSetting } from './useSetting';

/** Sites d'actualité choisis. */
export function useNewsFeeds() {
  const [newsFeeds, changeNewsFeeds] = useSetting(getNewsFeeds, setNewsFeeds);
  return { newsFeeds, changeNewsFeeds };
}
