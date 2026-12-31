import { type KeyboardEvent, useState } from 'react';
import type { NoteInput } from '../../../shared/notes';
import { Button } from '../Button/Button';
import styles from './NoteEditor.module.css';

interface NoteEditorProps {
  /** Fiche à modifier. Absente pour une nouvelle fiche. */
  note?: NoteInput;
  isSaving: boolean;
  error: string | null;
  onSave: (input: NoteInput) => void;
  onCancel: () => void;
}

/** Ligne du tableau en écriture. Ctrl + Entrée enregistre. */
export function NoteEditor({ note, isSaving, error, onSave, onCancel }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && event.ctrlKey && !isSaving) onSave({ title, content });
  }

  return (
    <tr onKeyDown={handleKeyDown}>
      <td>
        <input
          className={styles.title}
          aria-label="Titre"
          placeholder="Titre"
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </td>
      <td colSpan={2}>
        <textarea
          className={styles.content}
          aria-label="Contenu"
          placeholder="Note, prompt, résumé d'article…"
          rows={8}
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </td>
      <td>
        <div className={styles.actions}>
          <Button disabled={isSaving} onClick={() => onSave({ title, content })}>
            Enregistrer
          </Button>
          <Button onClick={onCancel}>Annuler</Button>
        </div>
      </td>
    </tr>
  );
}
