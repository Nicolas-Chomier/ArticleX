/** Nombre d'auteurs affichés sur une carte. */
export const MAX_AUTHORS = 3;

/** Date affichée sur une carte, ex. : `23 déc.` */
export const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });

/** arXiv ne publie qu'une fois par jour : inutile de redemander les mêmes articles. */
export const ARTICLES_CACHE_MS = 60 * 60 * 1000;

/** Clés du cache TanStack Query. */
export const ARTICLES_KEY = 'articles';
export const FAVORITES_KEY = 'favorites';
export const TRANSLATE_KEY = 'translate';
