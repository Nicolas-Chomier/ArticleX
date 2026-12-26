import type { NewsFeed } from '../../../shared/news';
import type { NewsItem } from '../../../shared/types';
import { getDb } from '../client';

/** Ligne brute telle que stockée en base : le site est en JSON. */
interface NewsFavoriteRow {
  url: string;
  title: string;
  summary: string;
  feed: string;
  published_at: string;
}

const toNewsItem = (row: NewsFavoriteRow): NewsItem => ({
  url: row.url,
  title: row.title,
  summary: row.summary,
  feed: JSON.parse(row.feed) as NewsFeed,
  publishedAt: row.published_at,
});

/** Accès aux données de la table `news_favorites`. */
export const newsFavoritesRepo = {
  /** Du dernier ajouté au plus ancien. */
  findAll(): NewsItem[] {
    const rows = getDb()
      .prepare('SELECT * FROM news_favorites ORDER BY created_at DESC, rowid DESC')
      .all() as NewsFavoriteRow[];
    return rows.map(toNewsItem);
  },

  /** Sans effet si l'actu est déjà en favori. */
  insert(item: NewsItem): void {
    getDb()
      .prepare(
        `INSERT INTO news_favorites (url, title, summary, feed, published_at)
         VALUES (@url, @title, @summary, @feed, @publishedAt)
         ON CONFLICT (url) DO NOTHING`,
      )
      .run({ ...item, feed: JSON.stringify(item.feed) });
  },

  delete(url: string): void {
    getDb().prepare('DELETE FROM news_favorites WHERE url = ?').run(url);
  },
};
