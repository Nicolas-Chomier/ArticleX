import { Button } from '../../components/Button/Button';
import { Message } from '../../components/Message/Message';
import { NewsGrid } from '../../components/NewsGrid/NewsGrid';
import { Page } from '../../components/Page/Page';
import { SettingsLink } from '../../components/SettingsLink/SettingsLink';
import { useNews } from '../../hooks/useNews';
import { useNewsFeeds } from '../../hooks/useNewsFeeds';

export function Home() {
  const { newsFeeds } = useNewsFeeds();
  const { data: news, isError, isFetching, refetch } = useNews(newsFeeds);

  return (
    <Page title="Actualités">
      {newsFeeds.length === 0 && (
        <Message>
          Aucun site choisi. <SettingsLink />
        </Message>
      )}

      {!news && isFetching && <Message role="status">Chargement des actus…</Message>}

      {isError && !isFetching && (
        <Message role="alert">
          <p>Impossible de charger les actus. Vérifie ta connexion puis réessaie.</p>
          <Button variant="ghost" onClick={() => void refetch()}>
            Réessayer
          </Button>
        </Message>
      )}

      {news?.length === 0 && <Message>Aucune actu pour l'instant.</Message>}

      {news && <NewsGrid news={news} />}
    </Page>
  );
}
