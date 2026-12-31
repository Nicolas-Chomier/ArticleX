import { Link } from 'react-router';
import type { GraphNote } from '../../../shared/notes';
import { getGroupColor, type LinkedNote } from '../../lib/functions/graph';
import styles from './NotePanel.module.css';

interface NotePanelProps {
  note: GraphNote;
  linkedNotes: LinkedNote[];
  onSelect: (id: number) => void;
}

/** Fiche ouverte dans le graphe : son texte, puis les liens trouvés par l'IA. */
export function NotePanel({ note, linkedNotes, onSelect }: NotePanelProps) {
  return (
    <aside className={styles.panel} aria-label="Fiche ouverte">
      <p className={styles.group} style={{ '--group-color': getGroupColor(note.group) }}>
        {note.group?.name ?? 'Pas encore reliée'}
      </p>
      <h2 className={styles.title} data-selectable>
        {note.title}
      </h2>
      <p className={styles.content} data-selectable>
        {note.content}
      </p>
      <Link className={styles.open} to="/notes" state={{ noteId: note.id }}>
        Ouvrir dans Mémo
      </Link>

      {note.group && (
        <h3 className={styles.subtitle}>
          {linkedNotes.length > 0 ? "Liens trouvés par l'IA" : "Aucun lien pour l'instant."}
        </h3>
      )}
      <ul className={styles.links}>
        {linkedNotes.map(({ note: linked, reason }) => (
          <li key={linked.id}>
            <button type="button" className={styles.link} onClick={() => onSelect(linked.id)}>
              <span
                className={styles.linkTitle}
                style={{ '--group-color': getGroupColor(linked.group) }}
              >
                {linked.title}
              </span>
              <span className={styles.reason}>{reason}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
