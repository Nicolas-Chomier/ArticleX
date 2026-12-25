import type { CategoryId } from '../../../shared/categories';
import type { Article } from '../../../shared/types';
import { getCategoryTags } from '../../lib/functions/categories';
import { formatAuthors, formatDate } from '../../lib/functions/format';
import { FavoriteButton } from '../FavoriteButton/FavoriteButton';
import { TranslateButton } from '../TranslateButton/TranslateButton';
import styles from './ArticleCard.module.css';

interface ArticleCardProps {
  article: Article;
  /** Catégories cochées, mises en avant sur la carte. */
  selectedCategories: CategoryId[];
  isFavorite: boolean;
  onToggleFavorite: () => void;
  /** Page Favoris : une poubelle remplace l'étoile, et l'article peut être traduit. */
  isRemovable?: boolean;
}

export function ArticleCard({
  article,
  selectedCategories,
  isFavorite,
  onToggleFavorite,
  isRemovable = false,
}: ArticleCardProps) {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <ul className={styles.categories} aria-label="Catégories">
          {getCategoryTags(article.categories, selectedCategories).map((tag) => (
            <li
              key={tag.id}
              className={styles.category}
              data-selected={tag.isSelected || undefined}
            >
              {tag.label}
            </li>
          ))}
        </ul>
        <time className={styles.date} dateTime={article.publishedAt}>
          {formatDate(article.publishedAt)}
        </time>
      </header>

      <h2 className={styles.title}>{article.title}</h2>
      <p className={styles.authors} title={article.authors.join(', ')}>
        {formatAuthors(article.authors)}
      </p>
      <p className={styles.summary}>{article.summary}</p>

      <footer className={styles.footer}>
        <a
          className={styles.link}
          href={article.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Lire : ${article.title}`}
        >
          Lire
        </a>
        <a
          className={styles.link}
          href={article.pdfUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`PDF : ${article.title}`}
        >
          PDF
        </a>
        {isRemovable && !article.isTranslated && (
          <TranslateButton articleId={article.id} articleTitle={article.title} />
        )}
        <FavoriteButton
          articleTitle={article.title}
          isFavorite={isFavorite}
          isRemovable={isRemovable}
          onToggle={onToggleFavorite}
        />
      </footer>
    </article>
  );
}
