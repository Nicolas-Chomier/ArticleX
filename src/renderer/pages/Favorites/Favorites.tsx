import { ArticleGrid } from '../../components/ArticleGrid/ArticleGrid';
import { Message } from '../../components/Message/Message';
import { NewsGrid } from '../../components/NewsGrid/NewsGrid';
import { Page } from '../../components/Page/Page';
import { Section } from '../../components/Section/Section';
import { useCategories } from '../../hooks/useCategories';
import { useFavorites } from '../../hooks/useFavorites';
import { useNewsFavorites } from '../../hooks/useNewsFavorites';

export function Favorites() {
  const { categories } = useCategories();
  const { favorites, isError: isArticlesError } = useFavorites();
  const { favorites: newsFavorites, isError: isNewsError } = useNewsFavorites();

  return (
    <Page title="Favoris">
      {(isArticlesError || isNewsError) && (
        <Message role="alert">Impossible de charger les favoris.</Message>
      )}

      {favorites?.length === 0 && newsFavorites?.length === 0 && (
        <Message>Aucun favori pour l'instant.</Message>
      )}

      {!!newsFavorites?.length && (
        <Section title="Actus">
          <NewsGrid news={newsFavorites} isRemovable />
        </Section>
      )}

      {!!favorites?.length && (
        <Section title="Articles scientifiques">
          <ArticleGrid articles={favorites} selectedCategories={categories} isRemovable />
        </Section>
      )}
    </Page>
  );
}
