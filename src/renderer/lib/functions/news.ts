import { isNewsFeedId, type NewsFeedId } from '../../../shared/news';
import type { NewsItem } from '../../../shared/types';
import { AI_ACRONYMS, AI_TERMS, DEFAULT_NEWS_FEEDS, MAX_READ_NEWS } from '../constants/news';
import { STORAGE_KEYS } from '../constants/storage';
import { readList, writeList } from './storage';

/** Sites d'actualité choisis dans les paramètres, sinon tous. */
export function getNewsFeeds(): NewsFeedId[] {
  return readList(STORAGE_KEYS.newsFeeds, isNewsFeedId, DEFAULT_NEWS_FEEDS);
}

export function setNewsFeeds(feedIds: NewsFeedId[]): void {
  writeList(STORAGE_KEYS.newsFeeds, feedIds);
}

/** Filtre « Seulement l'IA » : actif tant qu'il n'a pas été décoché. */
export function getAiOnly(): boolean {
  return localStorage.getItem(STORAGE_KEYS.aiOnly) !== 'false';
}

export function setAiOnly(isAiOnly: boolean): void {
  localStorage.setItem(STORAGE_KEYS.aiOnly, String(isAiOnly));
}

/** Trouve un de ces mots en entier, au singulier ou avec un « s ». */
const createWordRegex = (words: string[], flags: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])(${words.join('|')})s?(?![\\p{L}\\p{N}])`, flags);

const ACRONYMS_REGEX = createWordRegex(AI_ACRONYMS, 'u');
const TERMS_REGEX = createWordRegex(AI_TERMS, 'iu');

/** Garde les actus sur l'IA : site consacré à l'IA, ou mot-clé dans le titre ou le résumé. */
export function keepAiNews(news: NewsItem[]): NewsItem[] {
  return news.filter(({ feed, title, summary }) => {
    const text = `${title} ${summary}`;
    return feed.isAboutAi || ACRONYMS_REGEX.test(text) || TERMS_REGEX.test(text);
  });
}

/** Adresses des actus déjà ouvertes, de la dernière à la plus ancienne. */
export function getReadNews(): string[] {
  return readList(STORAGE_KEYS.readNews, (url) => typeof url === 'string', []);
}

export function setReadNews(urls: string[]): void {
  writeList(STORAGE_KEYS.readNews, urls);
}

/** Ajoute une actu lue en tête de liste. */
export function addReadNews(urls: string[], url: string): string[] {
  return [url, ...urls.filter((other) => other !== url)].slice(0, MAX_READ_NEWS);
}
