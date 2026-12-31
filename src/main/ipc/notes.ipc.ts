import { IPC } from '../../shared/ipc';
import type { Note, NoteInput } from '../../shared/notes';
import { noteGraphService } from '../services/noteGraph.service';
import { notesService } from '../services/notes.service';
import { secureHandle } from './secure';

export function registerNotesIpc(): void {
  secureHandle(IPC.notes.list, () => notesService.list());
  secureHandle(IPC.notes.add, (_event, input: NoteInput) => notesService.add(input));
  secureHandle(IPC.notes.update, (_event, id: number, input: NoteInput) =>
    notesService.update(id, input),
  );
  secureHandle(IPC.notes.remove, (_event, id: number) => notesService.remove(id));
  secureHandle(IPC.notes.restore, (_event, note: Note) => notesService.restore(note));
  secureHandle(IPC.noteGraph.get, () => noteGraphService.get());
  secureHandle(IPC.noteGraph.analyze, () => noteGraphService.analyze());
}
