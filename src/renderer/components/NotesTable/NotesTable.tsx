import type { ReactNode } from 'react';
import styles from './NotesTable.module.css';

/** Tableau des fiches. Les lignes sont des NoteRow et des NoteEditor. */
export function NotesTable({ children }: { children: ReactNode }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Titre</th>
          <th scope="col">Contenu</th>
          <th scope="col">Modifiée</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}
