import { isNewsFeedId } from '../../shared/news';
import type { NewsItem } from '../../shared/types';
import { newsFavoritesRepo } from '../db/repositories/newsFavorites.repo';
import { isDate, isText } from './validation';

/** Vérifie l'actu venant du renderer : une ligne incomplète casserait l'affichage des favoris. */
function isNewsItem(value: NewsItem | null | undefined): value is NewsItem {
  return (
    !!value &&
    [value.url, value.title].every(isText) &&
    typeof value.summary === 'string' &&
    isNewsFeedId(value.feed?.id) &&
    [value.feed.label, value.feed.color].every(isText) &&
    isDate(value.publishedAt)
  );
}

export const newsFavoritesService = {
  list(): NewsItem[] {
    return newsFavoritesRepo.findAll();
  },

  /** Enregistre toute l'actu : elle reste lisible même si elle disparaît du flux. */
  add(item: NewsItem): void {
    if (!isNewsItem(item)) throw new Error('Actu invalide.');
    newsFavoritesRepo.insert(item);
  },

  remove(url: string): void {
    if (!isText(url)) throw new Error('Adresse invalide.');
    newsFavoritesRepo.delete(url);
  },
};
