import { Button } from '../../components/Button/Button';
import { LoadError } from '../../components/LoadError/LoadError';
import { Message } from '../../components/Message/Message';
import { NewsGrid } from '../../components/NewsGrid/NewsGrid';
import { Page } from '../../components/Page/Page';
import { SettingsLink } from '../../components/SettingsLink/SettingsLink';
import { useAiOnly } from '../../hooks/useAiOnly';
import { useNews } from '../../hooks/useNews';
import { useNewsFeeds } from '../../hooks/useNewsFeeds';

export function Home() {
  const { newsFeeds } = useNewsFeeds();
  const { isAiOnly } = useAiOnly();
  const { data: news, isError, isFetching, refetch } = useNews(newsFeeds, isAiOnly);

  return (
    <Page
      title="Actualités"
      action={
        <Button disabled={isFetching || newsFeeds.length === 0} onClick={() => void refetch()}>
          {isFetching ? 'Chargement…' : 'Rafraîchir'}
        </Button>
      }
    >
      {newsFeeds.length === 0 && (
        <Message>
          Aucun site choisi. <SettingsLink />
        </Message>
      )}

      {!news && isFetching && <Message role="status">Chargement des actus…</Message>}

      {isError && !isFetching && <LoadError subject="les actus" onRetry={() => void refetch()} />}

      {news?.length === 0 && <Message>Aucune actu pour l'instant.</Message>}

      {news && <NewsGrid news={news} />}
    </Page>
  );
}
