import { Link } from 'react-router';
import { ArticleGrid } from '../../components/ArticleGrid/ArticleGrid';
import { Button } from '../../components/Button/Button';
import { Message } from '../../components/Message/Message';
import { Page } from '../../components/Page/Page';
import { useArticles } from '../../hooks/useArticles';
import { useCategories } from '../../hooks/useCategories';
import { useKeywords } from '../../hooks/useKeywords';
import { usePeriod } from '../../hooks/usePeriod';
import { formatArticlesSummary, formatOverPeriod } from '../../lib/functions/format';
import styles from './Home.module.css';

export function Home() {
  const { categories } = useCategories();
  const { keywords } = useKeywords();
  const { periodDays } = usePeriod();
  const { data, isError, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } =
    useArticles({ categories, keywords, periodDays });
  const canLoadMore = hasNextPage && (!isError || isFetching);
  const summary = data && formatArticlesSummary(data.total, periodDays, keywords.length > 0);

  return (
    <Page title="Articles récents" subtitle={summary}>
      {categories.length === 0 && (
        <Message>
          Aucune catégorie choisie.
          <Link className={styles.link} to="/settings">
            Choisir dans les paramètres
          </Link>
        </Message>
      )}

      {data?.articles.length === 0 && (
        <Message>Aucun article ne correspond {formatOverPeriod(periodDays)}.</Message>
      )}

      {data && <ArticleGrid articles={data.articles} selectedCategories={categories} />}

      {!data && isFetching && <Message role="status">Chargement des articles…</Message>}

      {isError && !isFetching && (
        <Message role="alert">
          <p>Impossible de charger les articles. Vérifie ta connexion puis réessaie.</p>
          <Button variant="ghost" onClick={() => void (data ? fetchNextPage() : refetch())}>
            Réessayer
          </Button>
        </Message>
      )}

      {canLoadMore && (
        <div className={styles.loadMore}>
          <Button variant="ghost" disabled={isFetching} onClick={() => void fetchNextPage()}>
            {isFetchingNextPage ? 'Chargement…' : 'Charger plus'}
          </Button>
        </div>
      )}
    </Page>
  );
}
