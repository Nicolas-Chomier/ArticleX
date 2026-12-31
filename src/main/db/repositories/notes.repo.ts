import type { Note, NoteInput } from '../../../shared/notes';
import { getDb } from '../client';

const COLUMNS = 'id, title, content, created_at AS createdAt, updated_at AS updatedAt';

/** Accès aux données de la table `notes`. */
export const notesRepo = {
  /** De la dernière modifiée à la plus ancienne. */
  findAll(): Note[] {
    return getDb()
      .prepare(`SELECT ${COLUMNS} FROM notes ORDER BY updated_at DESC, id DESC`)
      .all() as Note[];
  },

  findById(id: number): Note | null {
    const row = getDb().prepare(`SELECT ${COLUMNS} FROM notes WHERE id = ?`).get(id);
    return (row as Note | undefined) ?? null;
  },

  insert({ title, content }: NoteInput, date: string): void {
    getDb()
      .prepare('INSERT INTO notes (title, content, created_at, updated_at) VALUES (?, ?, ?, ?)')
      .run(title, content, date, date);
  },

  /** Remet une fiche supprimée, avec son identifiant et ses dates. Sans effet si elle existe. */
  restore(note: Note): void {
    getDb()
      .prepare(
        `INSERT INTO notes (id, title, content, created_at, updated_at)
         VALUES (@id, @title, @content, @createdAt, @updatedAt)
         ON CONFLICT (id) DO NOTHING`,
      )
      .run(note);
  },

  update(id: number, { title, content }: NoteInput, date: string): void {
    getDb()
      .prepare('UPDATE notes SET title = ?, content = ?, updated_at = ? WHERE id = ?')
      .run(title, content, date, id);
  },

  delete(id: number): void {
    getDb().prepare('DELETE FROM notes WHERE id = ?').run(id);
  },
};
