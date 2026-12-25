import type { ReactNode } from 'react';
import styles from './Message.module.css';

interface MessageProps {
  /** 'status' pour un chargement, 'alert' pour une erreur : annoncé par les lecteurs d'écran. */
  role?: 'status' | 'alert';
  children: ReactNode;
}

/** Message centré affiché à la place du contenu : vide, chargement ou erreur. */
export function Message({ role, children }: MessageProps) {
  return (
    <div className={styles.message} role={role}>
      {children}
    </div>
  );
}
