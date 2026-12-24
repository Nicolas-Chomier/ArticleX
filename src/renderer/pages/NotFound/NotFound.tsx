import { useNavigate } from 'react-router';
import { Button } from '../../components/Button/Button';
import styles from './NotFound.module.css';

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <h1 className={styles.code}>404</h1>
      <p className={styles.muted}>Cette page n'existe pas.</p>
      <Button variant="ghost" onClick={() => navigate('/')}>
        Retour à l'accueil
      </Button>
    </div>
  );
}
