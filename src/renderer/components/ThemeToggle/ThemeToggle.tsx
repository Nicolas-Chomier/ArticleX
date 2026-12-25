import { Toggle } from '@base-ui/react/toggle';
import { useTheme } from '../../hooks/useTheme';
import styles from './ThemeToggle.module.css';

/** Bouton soleil / lune : l'icône affichée est celle du thème actif. */
export function ThemeToggle() {
  const { isDark, setDarkMode } = useTheme();

  return (
    <Toggle
      className={styles.toggle}
      pressed={isDark}
      onPressedChange={setDarkMode}
      aria-label="Mode nuit"
    >
      <svg className={styles.sun} viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" />
      </svg>
      <svg className={styles.moon} viewBox="0 0 24 24" aria-hidden>
        <path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11z" />
      </svg>
    </Toggle>
  );
}
