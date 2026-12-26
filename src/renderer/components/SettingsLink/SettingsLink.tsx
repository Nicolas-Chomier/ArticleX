import { Link } from 'react-router';
import styles from './SettingsLink.module.css';

/** Lien vers les paramètres, affiché quand rien n'est coché. */
export function SettingsLink() {
  return (
    <Link className={styles.link} to="/settings">
      Choisir dans les paramètres
    </Link>
  );
}
