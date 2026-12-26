import type { NewsItem } from '../../../shared/types';
import { useNewsFavorites } from '../../hooks/useNewsFavorites';
import { useReadNews } from '../../hooks/useReadNews';
import { CardGrid } from '../CardGrid/CardGrid';
import { NewsCard } from '../NewsCard/NewsCard';

interface NewsGridProps {
  news: NewsItem[];
  /** Page Favoris : une poubelle remplace l'étoile, et les actus lues ne sont pas grisées. */
  isRemovable?: boolean;
}

/** Grille d'actus, avec ajout et retrait des favoris. */
export function NewsGrid({ news, isRemovable }: NewsGridProps) {
  const { isNewsFavorite, toggleNewsFavorite } = useNewsFavorites();
  const { isRead, markAsRead } = useReadNews();

  return (
    <CardGrid>
      {news.map((item) => (
        <NewsCard
          key={item.url}
          item={item}
          isFavorite={isNewsFavorite(item.url)}
          onToggleFavorite={() => toggleNewsFavorite(item)}
          isRemovable={isRemovable}
          isRead={!isRemovable && isRead(item.url)}
          onRead={() => markAsRead(item.url)}
        />
      ))}
    </CardGrid>
  );
}
