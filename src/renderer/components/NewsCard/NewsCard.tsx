import type { NewsItem } from '../../../shared/types';
import { formatDate } from '../../lib/functions/format';
import { FavoriteButton } from '../FavoriteButton/FavoriteButton';
import styles from './NewsCard.module.css';

interface NewsCardProps {
  item: NewsItem;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  /** Page Favoris : une poubelle remplace l'étoile. */
  isRemovable?: boolean;
}

export function NewsCard({
  item,
  isFavorite,
  onToggleFavorite,
  isRemovable = false,
}: NewsCardProps) {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <span className={styles.source} style={{ '--feed-color': item.feed.color }}>
          {item.feed.label}
        </span>
        <time className={styles.date} dateTime={item.publishedAt}>
          {formatDate(item.publishedAt)}
        </time>
      </header>

      <h2 className={styles.title}>{item.title}</h2>
      <p className={styles.summary}>{item.summary}</p>

      <footer className={styles.footer}>
        <a
          className={styles.link}
          href={item.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Lire : ${item.title}`}
        >
          Lire
        </a>
        <FavoriteButton
          articleTitle={item.title}
          isFavorite={isFavorite}
          isRemovable={isRemovable}
          onToggle={onToggleFavorite}
        />
      </footer>
    </article>
  );
}
