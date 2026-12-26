import type { NewsItem } from '../../../shared/types';
import { formatDate } from '../../lib/functions/format';
import styles from './NewsCard.module.css';

/** Carte d'une actu : un clic ouvre l'article dans le navigateur. */
export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <a className={styles.card} href={item.url} target="_blank" rel="noreferrer">
      <div className={styles.header}>
        <span className={styles.source} style={{ '--feed-color': item.feed.color }}>
          {item.feed.label}
        </span>
        <time className={styles.date} dateTime={item.publishedAt}>
          {formatDate(item.publishedAt)}
        </time>
      </div>
      <h2 className={styles.title}>{item.title}</h2>
      <p className={styles.summary}>{item.summary}</p>
    </a>
  );
}
