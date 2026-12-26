import type { ReactNode } from 'react';
import styles from './CardGrid.module.css';

/** Grille de cartes : le nombre de colonnes suit la largeur de la fenêtre. */
export function CardGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
