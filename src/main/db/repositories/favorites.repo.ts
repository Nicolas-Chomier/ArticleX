import type { Article } from '../../../shared/types';
import { getDb } from '../client';

/** Ligne brute telle que stockée en base : les listes sont en JSON. */
interface FavoriteRow {
  id: string;
  title: string;
  summary: string;
  authors: string;
  categories: string;
  published_at: string;
  url: string;
  pdf_url: string;
  is_translated: number;
}

const toArticle = (row: FavoriteRow): Article => ({
  id: row.id,
  title: row.title,
  summary: row.summary,
  authors: JSON.parse(row.authors) as string[],
  categories: JSON.parse(row.categories) as string[],
  publishedAt: row.published_at,
  url: row.url,
  pdfUrl: row.pdf_url,
  isTranslated: row.is_translated === 1,
});

/** Accès aux données de la table `favorites`. */
export const favoritesRepo = {
  /** Du dernier ajouté au plus ancien. */
  findAll(): Article[] {
    const rows = getDb()
      .prepare('SELECT * FROM favorites ORDER BY created_at DESC, rowid DESC')
      .all() as FavoriteRow[];
    return rows.map(toArticle);
  },

  findById(id: string): Article | null {
    const row = getDb().prepare('SELECT * FROM favorites WHERE id = ?').get(id) as
      FavoriteRow | undefined;
    return row ? toArticle(row) : null;
  },

  /** Remplace le titre et le résumé d'origine. Sans effet si le favori a été retiré. */
  saveTranslation(id: string, title: string, summary: string): void {
    getDb()
      .prepare('UPDATE favorites SET title = ?, summary = ?, is_translated = 1 WHERE id = ?')
      .run(title, summary, id);
  },

  /** Sans effet si l'article est déjà en favori. */
  insert(article: Article): void {
    getDb()
      .prepare(
        `INSERT INTO favorites (id, title, summary, authors, categories, published_at, url, pdf_url)
         VALUES (@id, @title, @summary, @authors, @categories, @publishedAt, @url, @pdfUrl)
         ON CONFLICT (id) DO NOTHING`,
      )
      .run({
        ...article,
        authors: JSON.stringify(article.authors),
        categories: JSON.stringify(article.categories),
      });
  },

  delete(id: string): void {
    getDb().prepare('DELETE FROM favorites WHERE id = ?').run(id);
  },
};
