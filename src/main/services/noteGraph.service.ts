import type { Note, NoteGraph } from '../../shared/notes';
import { NOTE_ANALYSIS } from '../constants';
import { noteGraphRepo } from '../db/repositories/noteGraph.repo';
import { notesRepo } from '../db/repositories/notes.repo';
import { aiService } from './ai.service';
import { buildAnalysisPrompt, getGroups, parseAnalyses } from './noteAnalysis';

/** Lecture en cours : un deuxième appel attend le même résultat, au lieu de payer deux fois l'IA. */
let running: Promise<void> | null = null;

async function analyzeBatch(): Promise<void> {
  const ids = noteGraphRepo.findPendingIds().slice(0, NOTE_ANALYSIS.batchSize);
  const batch = ids.map((id) => notesRepo.findById(id)).filter((note): note is Note => !!note);
  if (batch.length === 0) return;

  const allNotes = noteGraphRepo.findNotes();
  const groups = getGroups(allNotes);
  const others = allNotes
    .filter((note) => !ids.includes(note.id))
    .slice(0, NOTE_ANALYSIS.maxOtherNotes);

  const answer = await aiService.complete({
    system: NOTE_ANALYSIS.systemPrompt,
    prompt: buildAnalysisPrompt(batch, others, groups),
    schema: NOTE_ANALYSIS.answerSchema,
  });
  const analyses = parseAnalyses(answer, batch, others, groups);
  // Sans cette erreur, la page redemanderait le même lot sans fin.
  if (analyses.length === 0) throw new Error("L'IA n'a rangé aucune fiche. Réessaie.");
  noteGraphRepo.saveAnalyses(analyses);
}

export const noteGraphService = {
  get(): NoteGraph {
    return {
      notes: noteGraphRepo.findNotes(),
      links: noteGraphRepo.findLinks(),
      pendingCount: noteGraphRepo.findPendingIds().length,
    };
  },

  /** Fait lire à l'IA le prochain lot de fiches nouvelles ou modifiées. */
  analyze(): Promise<void> {
    running ??= analyzeBatch().finally(() => {
      running = null;
    });
    return running;
  },
};
