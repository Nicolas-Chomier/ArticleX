import { useState } from 'react';
import { useLocation } from 'react-router';
import type { Note, NoteInput } from '../../../shared/notes';
import { Button } from '../../components/Button/Button';
import { Message } from '../../components/Message/Message';
import { NoteEditor } from '../../components/NoteEditor/NoteEditor';
import { NoteRow } from '../../components/NoteRow/NoteRow';
import { NotesTable } from '../../components/NotesTable/NotesTable';
import { Page } from '../../components/Page/Page';
import { SearchField } from '../../components/SearchField/SearchField';
import { useNotes } from '../../hooks/useNotes';
import { getIpcErrorMessage } from '../../lib/functions/errors';
import { formatNoteCount, searchNotes } from '../../lib/functions/notes';
import styles from './Notes.module.css';

export function Notes() {
  const { notes, isError, save, remove, restore } = useNotes();
  const [search, setSearch] = useState('');
  // La page Graphe peut demander d'ouvrir une fiche.
  const location = useLocation() as { state: { noteId?: number } | null };
  const [editing, setEditing] = useState<number | 'new' | null>(location.state?.noteId ?? null);
  const [removedNote, setRemovedNote] = useState<Note | null>(null);

  const found = notes && searchNotes(notes, search);
  // La fiche ouverte reste affichée même si la recherche ne la trouve pas.
  const visibleNotes = notes?.filter((note) => note.id === editing || found?.includes(note));

  // Une fiche supprimée entre-temps ne bloque pas les autres.
  const isEditing = editing === 'new' || !!notes?.some(({ id }) => id === editing);

  function startEditing(target: number | 'new' | null) {
    save.reset();
    setEditing(target);
  }

  const editorProps = {
    isSaving: save.isPending,
    error: save.error && getIpcErrorMessage(save.error),
    onCancel: () => startEditing(null),
    onSave: (input: NoteInput) =>
      save.mutate(
        { id: editing === 'new' || editing === null ? undefined : editing, input },
        { onSuccess: () => setEditing(null) },
      ),
  };

  return (
    <Page
      title="Mémo"
      subtitle={found && formatNoteCount(found.length)}
      action={
        <div className={styles.toolbar}>
          <SearchField label="Rechercher une fiche" value={search} onChange={setSearch} />
          <Button disabled={isEditing} onClick={() => startEditing('new')}>
            Nouvelle fiche
          </Button>
        </div>
      }
    >
      {removedNote && (
        <div className={styles.removed} role="status">
          <p>« {removedNote.title} » supprimée.</p>
          <Button
            onClick={() => restore.mutate(removedNote, { onSuccess: () => setRemovedNote(null) })}
          >
            Annuler la suppression
          </Button>
        </div>
      )}

      {isError && <Message role="alert">Impossible de charger les fiches.</Message>}
      {(remove.isError || restore.isError) && (
        <Message role="alert">La fiche n'a pas pu être modifiée. Réessaie.</Message>
      )}

      {visibleNotes && (visibleNotes.length > 0 || editing === 'new') && (
        <NotesTable>
          {editing === 'new' && <NoteEditor {...editorProps} />}
          {visibleNotes.map((note) =>
            note.id === editing ? (
              <NoteEditor key={note.id} note={note} {...editorProps} />
            ) : (
              <NoteRow
                key={note.id}
                note={note}
                canEdit={!isEditing}
                onEdit={() => startEditing(note.id)}
                onRemove={() => remove.mutate(note, { onSuccess: () => setRemovedNote(note) })}
              />
            ),
          )}
        </NotesTable>
      )}

      {visibleNotes?.length === 0 && editing !== 'new' && (
        <Message>
          {search
            ? 'Aucune fiche trouvée.'
            : "Aucune fiche pour l'instant. Garde ici tes notes, tes prompts et tes résumés."}
        </Message>
      )}
    </Page>
  );
}
