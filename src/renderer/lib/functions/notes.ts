import type { NoteGroup, NoteInput } from '../../../shared/notes';
import { STORAGE_KEYS } from '../constants/storage';

/** Sans majuscules ni accents, pour comparer. */
const simplify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

/** Fiches dont le titre, le contenu ou le groupe contient la recherche. */
export function searchNotes<T extends NoteInput & { group?: NoteGroup | null }>(
  notes: T[],
  search: string,
): T[] {
  const query = simplify(search.trim());
  return notes.filter(({ title, content, group }) =>
    simplify(`${title}\n${content}\n${group?.name ?? ''}`).includes(query),
  );
}

/** Ex. : `1 fiche`, `12 fiches` */
export function formatNoteCount(count: number): string {
  return `${count.toLocaleString('fr-FR')} fiche${count > 1 ? 's' : ''}`;
}

/** Option « Relier avec l'IA » : active tant qu'elle n'a pas été décochée. */
export function getAiLinks(): boolean {
  return localStorage.getItem(STORAGE_KEYS.aiLinks) !== 'false';
}

export function setAiLinks(isEnabled: boolean): void {
  localStorage.setItem(STORAGE_KEYS.aiLinks, String(isEnabled));
}
