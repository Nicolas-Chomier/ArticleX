import type { Note } from '../../../shared/notes';
import { useCopyText } from '../../hooks/useCopyText';
import { formatDate } from '../../lib/functions/format';
import { Button } from '../Button/Button';
import styles from './NoteRow.module.css';

interface NoteRowProps {
  note: Note;
  /** Faux pendant la modification d'une autre fiche, pour ne pas perdre sa saisie. */
  canEdit: boolean;
  onEdit: () => void;
  onRemove: () => void;
}

/** Ligne du tableau en lecture. */
export function NoteRow({ note, canEdit, onEdit, onRemove }: NoteRowProps) {
  const { status, copy } = useCopyText();

  return (
    <tr className={styles.row}>
      <th scope="row" className={styles.title} data-selectable>
        {note.title}
      </th>
      <td>
        <p className={styles.content} data-selectable>
          {note.content}
        </p>
      </td>
      <td className={styles.date}>
        <time dateTime={note.updatedAt}>{formatDate(note.updatedAt)}</time>
      </td>
      <td>
        <div className={styles.actions}>
          <Button
            aria-label={`Copier : ${note.title}`}
            onClick={() => void copy(note.content || note.title)}
          >
            {status === 'idle' && 'Copier'}
            {status === 'copied' && 'Copié'}
            {status === 'failed' && 'Échec'}
          </Button>
          <Button aria-label={`Modifier : ${note.title}`} disabled={!canEdit} onClick={onEdit}>
            Modifier
          </Button>
          <Button aria-label={`Supprimer : ${note.title}`} onClick={onRemove}>
            Supprimer
          </Button>
        </div>
      </td>
    </tr>
  );
}
