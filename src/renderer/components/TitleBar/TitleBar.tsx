import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import styles from './TitleBar.module.css';

/**
 * Barre de titre custom (la fenêtre n'a pas de cadre natif).
 * La zone `drag` permet de déplacer la fenêtre ; les boutons sont en `no-drag`.
 */
export function TitleBar({ title }: { title: string }) {
  const { minimize, toggleMaximize, close } = window.api.window;

  return (
    <header className={styles.titleBar}>
      <span className={styles.title}>{title}</span>

      <div className={styles.controls}>
        <ThemeToggle />
        <button className={styles.minimize} onClick={minimize} aria-label="Réduire">
          <svg viewBox="0 0 10 10" aria-hidden>
            <path d="M1 5h8" />
          </svg>
        </button>
        <button className={styles.maximize} onClick={toggleMaximize} aria-label="Agrandir">
          <svg viewBox="0 0 10 10" aria-hidden>
            <rect x="1.5" y="1.5" width="7" height="7" rx="1.5" />
          </svg>
        </button>
        <button className={styles.close} onClick={close} aria-label="Fermer">
          <svg viewBox="0 0 10 10" aria-hidden>
            <path d="M2 2l6 6M8 2l-6 6" />
          </svg>
        </button>
      </div>
    </header>
  );
}
