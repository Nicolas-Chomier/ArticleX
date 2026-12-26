import { addReadNews, getReadNews, setReadNews } from '../lib/functions/news';
import { useSetting } from './useSetting';

/** Actus déjà ouvertes, retenues par leur adresse. */
export function useReadNews() {
  const [readNews, changeReadNews] = useSetting(getReadNews, setReadNews);

  return {
    isRead: (url: string) => readNews.includes(url),
    markAsRead: (url: string) => changeReadNews(addReadNews(readNews, url)),
  };
}
