import { Button } from '../../components/Button/Button';
import { CardGrid } from '../../components/CardGrid/CardGrid';
import { Message } from '../../components/Message/Message';
import { NewsCard } from '../../components/NewsCard/NewsCard';
import { Page } from '../../components/Page/Page';
import { SettingsLink } from '../../components/SettingsLink/SettingsLink';
import { useNews } from '../../hooks/useNews';
import { useNewsFeeds } from '../../hooks/useNewsFeeds';

export function Actu() {
  const { newsFeeds } = useNewsFeeds();
  const { data: news, isError, isFetching, refetch } = useNews(newsFeeds);

  return (
    <Page title="Actu">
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

      {news && (
        <CardGrid>
          {news.map((item) => (
            <NewsCard key={item.url} item={item} />
          ))}
        </CardGrid>
      )}
    </Page>
  );
}
