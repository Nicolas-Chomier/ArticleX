import type { GraphNote, Note, NoteGroup } from '../../shared/notes';
import { NOTE_ANALYSIS } from '../constants';
import type { NoteAnalysis } from '../db/repositories/noteGraph.repo';
import { isText } from './validation';

/** Réponse attendue, cf. NOTE_ANALYSIS.answerSchema. Rien n'est garanti : tout est vérifié. */
interface AnswerNote {
  id?: unknown;
  group?: unknown;
  hue?: unknown;
  links?: unknown;
}

const isHue = (value: unknown): value is number =>
  typeof value === 'number' && value >= 0 && value < 360;

const clean = (text: string, maxLength: number) =>
  text.replace(/\s+/g, ' ').trim().slice(0, maxLength);

/** Groupes de ces fiches, sans doublon. */
export function getGroups(notes: GraphNote[]): NoteGroup[] {
  return [...new Map(notes.flatMap(({ group }) => (group ? [[group.id, group]] : []))).values()];
}

/** Message envoyé à l'IA : les fiches à ranger, les autres en extrait et les groupes existants. */
export function buildAnalysisPrompt(
  batch: Note[],
  others: GraphNote[],
  groups: NoteGroup[],
): string {
  return JSON.stringify({
    existing_groups: groups.map(({ name, hue }) => ({ name, hue })),
    existing_notes: others.map(({ id, title, content, group }) => ({
      id,
      title: clean(title, NOTE_ANALYSIS.excerptLength),
      excerpt: clean(content, NOTE_ANALYSIS.excerptLength),
      group: group?.name,
    })),
    new_notes: batch.map(({ id, title, content }) => ({
      id,
      title: clean(title, NOTE_ANALYSIS.excerptLength),
      content: content.slice(0, NOTE_ANALYSIS.contentLength),
    })),
  });
}

/** Le JSON de la réponse, même entouré de texte ou d'un bloc de code. */
function parseAnswer(answer: string): AnswerNote[] {
  try {
    const json = answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1);
    const { notes } = JSON.parse(json) as { notes?: unknown };
    if (Array.isArray(notes)) return notes.filter((note) => typeof note === 'object' && note);
  } catch {
    // Signalé ci-dessous.
  }
  throw new Error("Réponse de l'IA illisible. Réessaie.");
}

/** Garde seulement ce qui est valable : fiches du lot, liens vers des fiches qui existent. */
export function parseAnalyses(
  answer: string,
  batch: Note[],
  others: GraphNote[],
  existingGroups: NoteGroup[],
): NoteAnalysis[] {
  const groups = new Map(
    existingGroups.map(({ name, hue }) => [name.toLowerCase(), { name, hue }]),
  );
  const knownIds = new Set([...batch, ...others].map(({ id }) => id));
  const answerNotes = parseAnswer(answer);

  return batch.flatMap(({ id: noteId, updatedAt: noteUpdatedAt }) => {
    const found = answerNotes.find(({ id }) => id === noteId);
    const name = isText(found?.group) ? clean(found.group, NOTE_ANALYSIS.groupNameLength) : '';
    if (!found || !name) return [];

    // Un groupe déjà connu garde son nom et sa couleur.
    const key = name.toLowerCase();
    const group = groups.get(key) ?? {
      name,
      hue: isHue(found.hue)
        ? Math.floor(found.hue)
        : (groups.size * NOTE_ANALYSIS.fallbackHueStep) % 360,
    };
    groups.set(key, group);

    const links = (Array.isArray(found.links) ? found.links : [])
      .map((link: { id?: unknown; reason?: unknown } | null) => ({
        noteId: link?.id as number,
        reason: isText(link?.reason) ? clean(link.reason, NOTE_ANALYSIS.reasonLength) : '',
      }))
      .filter((link) => link.noteId !== noteId && knownIds.has(link.noteId) && link.reason)
      .slice(0, NOTE_ANALYSIS.maxLinks);

    return [{ noteId, noteUpdatedAt, group, links }];
  });
}
