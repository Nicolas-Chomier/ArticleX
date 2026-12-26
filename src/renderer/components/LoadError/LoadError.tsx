import { Button } from '../Button/Button';
import { Message } from '../Message/Message';

interface LoadErrorProps {
  /** Ce qui n'a pas pu être chargé, ex. : `les actus`. */
  subject: string;
  onRetry: () => void;
}

/** Message d'échec d'un chargement, avec un bouton pour réessayer. */
export function LoadError({ subject, onRetry }: LoadErrorProps) {
  return (
    <Message role="alert">
      <p>Impossible de charger {subject}. Vérifie ta connexion puis réessaie.</p>
      <Button onClick={onRetry}>Réessayer</Button>
    </Message>
  );
}
