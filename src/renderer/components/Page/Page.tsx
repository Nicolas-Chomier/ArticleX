import type { ReactNode } from 'react';
import styles from './Page.module.css';

interface PageProps {
  title: string;
  subtitle?: ReactNode;
  /** Bouton à droite du titre. */
  action?: ReactNode;
  /** Le contenu remplit la fenêtre au lieu de défiler. */
  isFullHeight?: boolean;
  children: ReactNode;
}

/** Mise en page commune : titre, sous-titre éventuel, puis contenu. */
export function Page({ title, subtitle, action, isFullHeight, children }: PageProps) {
  return (
    <div className={styles.page} data-full-height={isFullHeight || undefined}>
      <header>
        <div>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}
