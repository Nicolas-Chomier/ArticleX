import { ArticleGrid } from '../../components/ArticleGrid/ArticleGrid';
import { Message } from '../../components/Message/Message';
import { Page } from '../../components/Page/Page';
import { useCategories } from '../../hooks/useCategories';
import { useFavorites } from '../../hooks/useFavorites';

export function Favorites() {
  const { categories } = useCategories();
  const { favorites, isError } = useFavorites();

  return (
    <Page title="Favoris">
      {isError && <Message role="alert">Impossible de charger les favoris.</Message>}

      {favorites?.length === 0 && <Message>Aucun favori pour l'instant.</Message>}

      {favorites && (
        <ArticleGrid articles={favorites} selectedCategories={categories} isRemovable />
      )}
    </Page>
  );
}
