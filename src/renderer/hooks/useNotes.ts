import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Note, NoteInput } from '../../shared/notes';
import { NOTE_GRAPH_KEY, NOTES_KEY } from '../lib/constants/notes';

/** Fiches enregistrées en base, et leurs modifications. */
export function useNotes() {
  const queryClient = useQueryClient();

  // networkMode 'always' : la base est locale, les fiches marchent aussi sans connexion.
  const options = {
    networkMode: 'always',
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [NOTES_KEY] });
      await queryClient.invalidateQueries({ queryKey: [NOTE_GRAPH_KEY] });
    },
  } as const;

  const { data: notes, isError } = useQuery({
    queryKey: [NOTES_KEY],
    queryFn: () => window.api.notes.list(),
    networkMode: 'always',
  });

  /** Sans `id`, crée une nouvelle fiche. */
  const save = useMutation({
    mutationFn: ({ id, input }: { id?: number; input: NoteInput }) =>
      id === undefined ? window.api.notes.add(input) : window.api.notes.update(id, input),
    ...options,
  });
  const remove = useMutation({
    mutationFn: (note: Note) => window.api.notes.remove(note.id),
    ...options,
  });
  const restore = useMutation({
    mutationFn: (note: Note) => window.api.notes.restore(note),
    ...options,
  });

  return { notes, isError, save, remove, restore };
}
