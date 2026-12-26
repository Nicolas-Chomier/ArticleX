import type { NewsItem } from '../../../shared/types';
import { useNewsFavorites } from '../../hooks/useNewsFavorites';
import { CardGrid } from '../CardGrid/CardGrid';
import { NewsCard } from '../NewsCard/NewsCard';

interface NewsGridProps {
  news: NewsItem[];
  /** Page Favoris : une poubelle remplace l'étoile. */
  isRemovable?: boolean;
}

/** Grille d'actus, avec ajout et retrait des favoris. */
export function NewsGrid({ news, isRemovable }: NewsGridProps) {
  const { isNewsFavorite, toggleNewsFavorite } = useNewsFavorites();

  return (
    <CardGrid>
      {news.map((item) => (
        <NewsCard
          key={item.url}
          item={item}
          isFavorite={isNewsFavorite(item.url)}
          onToggleFavorite={() => toggleNewsFavorite(item)}
          isRemovable={isRemovable}
        />
      ))}
    </CardGrid>
  );
}
