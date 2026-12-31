import type { GraphNote, NoteGroup, NoteLink } from '../../../shared/notes';
import { getDb } from '../client';

/** Ce que l'IA a trouvé pour une fiche, une fois sa réponse vérifiée. */
export interface NoteAnalysis {
  noteId: number;
  /** Date de la version lue par l'IA : si la fiche a changé depuis, elle sera relue. */
  noteUpdatedAt: string;
  group: Omit<NoteGroup, 'id'>;
  links: { noteId: number; reason: string }[];
}

interface GraphNoteRow {
  id: number;
  title: string;
  content: string;
  group_id: number | null;
  group_name: string;
  group_hue: number;
}

/**
 * Accès au travail de l'IA : tables `note_groups`, `note_analyses` et `note_links`.
 * Ne modifie jamais la table `notes`.
 */
export const noteGraphRepo = {
  findNotes(): GraphNote[] {
    const rows = getDb()
      .prepare(
        `SELECT n.id, n.title, n.content, g.id AS group_id, g.name AS group_name, g.hue AS group_hue
         FROM notes n
         LEFT JOIN note_analyses a ON a.note_id = n.id
         LEFT JOIN note_groups g ON g.id = a.group_id
         ORDER BY n.updated_at DESC, n.id DESC`,
      )
      .all() as GraphNoteRow[];
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      content: row.content,
      group:
        row.group_id === null
          ? null
          : { id: row.group_id, name: row.group_name, hue: row.group_hue },
    }));
  },

  findLinks(): NoteLink[] {
    return getDb()
      .prepare('SELECT source_id AS sourceId, target_id AS targetId, reason FROM note_links')
      .all() as NoteLink[];
  },

  /** Fiches jamais lues par l'IA, ou modifiées depuis. Les plus anciennes d'abord. */
  findPendingIds(): number[] {
    return getDb()
      .prepare(
        `SELECT n.id FROM notes n
         LEFT JOIN note_analyses a ON a.note_id = n.id AND a.note_updated_at = n.updated_at
         WHERE a.note_id IS NULL
         ORDER BY n.id`,
      )
      .pluck()
      .all() as number[];
  },

  /** Remplace les groupes et les liens de ces fiches, tout ou rien. */
  saveAnalyses(analyses: NoteAnalysis[]): void {
    const db = getDb();
    // Une fiche a pu être supprimée pendant que l'IA réfléchissait.
    const exists = db.prepare('SELECT 1 FROM notes WHERE id = ?');
    const deleteLinks = db.prepare('DELETE FROM note_links WHERE @id IN (source_id, target_id)');
    const insertGroup = db.prepare(
      'INSERT INTO note_groups (name, hue) VALUES (@name, @hue) ON CONFLICT (name) DO NOTHING',
    );
    const saveAnalysis = db.prepare(
      `INSERT INTO note_analyses (note_id, group_id, note_updated_at)
       VALUES (@noteId, (SELECT id FROM note_groups WHERE name = @groupName), @noteUpdatedAt)
       ON CONFLICT (note_id) DO UPDATE
       SET group_id = excluded.group_id, note_updated_at = excluded.note_updated_at`,
    );
    // Un lien vaut dans les deux sens : toujours rangé du plus petit identifiant au plus grand.
    const insertLink = db.prepare(
      `INSERT INTO note_links (source_id, target_id, reason)
       VALUES (min(@a, @b), max(@a, @b), @reason)
       ON CONFLICT (source_id, target_id) DO NOTHING`,
    );

    db.transaction(() => {
      const kept = analyses.filter(({ noteId }) => exists.get(noteId));
      // Tous les anciens liens d'abord, pour ne pas effacer un lien trouvé dans le même lot.
      for (const { noteId } of kept) deleteLinks.run({ id: noteId });

      for (const { noteId, noteUpdatedAt, group, links } of kept) {
        insertGroup.run(group);
        saveAnalysis.run({ noteId, noteUpdatedAt, groupName: group.name });
        for (const link of links) {
          if (exists.get(link.noteId)) {
            insertLink.run({ a: noteId, b: link.noteId, reason: link.reason });
          }
        }
      }
      db.prepare(
        'DELETE FROM note_groups WHERE id NOT IN (SELECT group_id FROM note_analyses)',
      ).run();
    })();
  },
};
