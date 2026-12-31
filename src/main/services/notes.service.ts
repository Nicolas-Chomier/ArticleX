import type { Note, NoteInput } from '../../shared/notes';
import { notesRepo } from '../db/repositories/notes.repo';
import { isDate, isId, isText } from './validation';

/** Vérifie la fiche venant du renderer, et prend la première ligne comme titre s'il est vide. */
function parseInput(input: NoteInput | null | undefined): NoteInput {
  if (typeof input?.title !== 'string' || typeof input.content !== 'string') {
    throw new Error('Fiche invalide.');
  }
  const content = input.content.trim();
  const title = input.title.trim() || (content.split('\n', 1)[0] ?? '').trim();
  if (!title) throw new Error('Écris un titre ou un contenu.');
  return { title, content };
}

function assertId(id: unknown): asserts id is number {
  if (!isId(id)) throw new Error('Identifiant invalide.');
}

const now = () => new Date().toISOString();

export const notesService = {
  list(): Note[] {
    return notesRepo.findAll();
  },

  add(input: NoteInput): void {
    notesRepo.insert(parseInput(input), now());
  },

  update(id: number, input: NoteInput): void {
    assertId(id);
    const { title, content } = parseInput(input);
    const note = notesRepo.findById(id);
    if (!note) throw new Error('Fiche introuvable.');
    // Rien de changé : la date reste la même, et l'IA n'a pas à relire la fiche.
    if (note.title === title && note.content === content) return;
    notesRepo.update(id, { title, content }, now());
  },

  remove(id: number): void {
    assertId(id);
    notesRepo.delete(id);
  },

  /** Annule une suppression. */
  restore(note: Note): void {
    assertId(note?.id);
    if (!isText(note.title) || typeof note.content !== 'string') throw new Error('Fiche invalide.');
    if (!isDate(note.createdAt) || !isDate(note.updatedAt)) throw new Error('Fiche invalide.');
    const { id, title, content, createdAt, updatedAt } = note;
    notesRepo.restore({ id, title, content, createdAt, updatedAt });
  },
};
