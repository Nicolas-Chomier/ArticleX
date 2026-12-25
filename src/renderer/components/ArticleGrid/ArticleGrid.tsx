import type { CategoryId } from '../../../shared/categories';
import type { Article } from '../../../shared/types';
import { useFavorites } from '../../hooks/useFavorites';
import { ArticleCard } from '../ArticleCard/ArticleCard';
import styles from './ArticleGrid.module.css';

interface ArticleGridProps {
  articles: Article[];
  /** Catégories cochées, mises en avant sur les cartes. */
  selectedCategories: CategoryId[];
  /** Page Favoris : une poubelle remplace l'étoile. */
  isRemovable?: boolean;
}

/** Grille d'articles, avec ajout et retrait des favoris. */
export function ArticleGrid({ articles, selectedCategories, isRemovable }: ArticleGridProps) {
  const { isFavorite, toggleFavorite } = useFavorites();

  return (
    <div className={styles.grid}>
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          selectedCategories={selectedCategories}
          isFavorite={isFavorite(article.id)}
          onToggleFavorite={() => toggleFavorite(article)}
          isRemovable={isRemovable}
        />
      ))}
    </div>
  );
}
