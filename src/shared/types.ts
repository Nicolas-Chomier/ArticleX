/** Types métier partagés entre main, preload et renderer. */
import type { CategoryId } from './categories';
import type { KeywordId } from './keywords';
import type { NewsFeed } from './news';

export interface Article {
  /** Identifiant arXiv avec sa version, ex. `2612.39769v1`. */
  id: string;
  title: string;
  summary: string;
  authors: string[];
  /** Codes arXiv, ex. `cs.AI`. La catégorie principale est la première. */
  categories: string[];
  /** Date ISO de la première version. */
  publishedAt: string;
  url: string;
  pdfUrl: string;
  /** Favoris seulement : titre et résumé remplacés par leur traduction française. */
  isTranslated?: boolean;
}

export interface ArticleFilters {
  categories: CategoryId[];
  /** Vide = pas de filtre par mot-clé. */
  keywords: KeywordId[];
  /** Nombre de jours, cf. period.ts. */
  periodDays: number;
}

export interface ArticlesPage {
  articles: Article[];
  /** Nombre total de résultats, toutes pages confondues. */
  total: number;
}

/** Actu d'un flux RSS. */
export interface NewsItem {
  title: string;
  /** Texte sans HTML, vide si le site n'en donne pas. */
  summary: string;
  /** Site d'où vient l'actu. */
  feed: NewsFeed;
  url: string;
  /** Date ISO en UTC. */
  publishedAt: string;
}
