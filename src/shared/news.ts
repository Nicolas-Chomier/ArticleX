/**
 * Sites d'actualité de l'accueil, à cocher dans les paramètres. Pour ajouter un site au format RSS :
 * une ligne ici suffit. `color` : couleur de son étiquette sur les cartes.
 * `isAboutAi` : le site ne parle que d'IA, le filtre « Seulement l'IA » garde donc tout.
 */
export const NEWS_FEEDS = [
  {
    id: 'le-monde',
    label: 'Le Monde (IA)',
    url: 'https://www.lemonde.fr/intelligence-artificielle/rss_full.xml',
    color: '#3b82f6',
    isAboutAi: true,
  },
  {
    id: 'actuia',
    label: 'ActuIA',
    url: 'https://www.actuia.com/feed/',
    color: '#a855f7',
    isAboutAi: true,
  },
  {
    id: 'korben',
    label: 'Korben',
    url: 'https://korben.info/feed',
    color: '#22c55e',
    isAboutAi: false,
  },
  {
    id: 'numerama',
    label: 'Numerama',
    url: 'https://www.numerama.com/feed/',
    color: '#f43f5e',
    isAboutAi: false,
  },
  { id: 'next', label: 'Next', url: 'https://next.ink/feed/', color: '#eab308', isAboutAi: false },
] as const;

export type NewsFeed = (typeof NEWS_FEEDS)[number];
export type NewsFeedId = NewsFeed['id'];

export function isNewsFeedId(value: unknown): value is NewsFeedId {
  return NEWS_FEEDS.some((feed) => feed.id === value);
}
