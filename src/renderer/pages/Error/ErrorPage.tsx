import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button } from '../../components/Button/Button';
import styles from './ErrorPage.module.css';

/** ErrorBoundary du router : remplace toute l'UI si une page plante au rendu. */
export function ErrorPage() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Erreur inconnue';

  return (
    <div className={styles.page}>
      <h1>Oups, une erreur est survenue</h1>
      <pre className={styles.message} data-selectable>
        {message}
      </pre>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => window.location.reload()}>
          Recharger
        </Button>
        <Button variant="ghost" onClick={() => window.api.window.close()}>
          Fermer
        </Button>
      </div>
    </div>
  );
}
