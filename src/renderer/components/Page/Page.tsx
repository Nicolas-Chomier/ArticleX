import type { ReactNode } from 'react';
import styles from './Page.module.css';

interface PageProps {
  title: string;
  subtitle?: ReactNode;
  /** Bouton à droite du titre. */
  action?: ReactNode;
  children: ReactNode;
}

/** Mise en page commune : titre, sous-titre éventuel, puis contenu. */
export function Page({ title, subtitle, action, children }: PageProps) {
  return (
    <div className={styles.page}>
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
