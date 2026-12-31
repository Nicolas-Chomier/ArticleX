import type { GraphNote, NoteGraph, NoteGroup } from '../../../shared/notes';
import { GRAPH } from '../constants/graph';

export type Point3D = [x: number, y: number, z: number];

/** Fiche reliée à celle qui est ouverte. */
export interface LinkedNote {
  note: GraphNote;
  reason: string;
}

/** Couleur d'un groupe, lisible dans les deux thèmes (cf. --group-lightness dans variables.css). */
export function getGroupColor(group: NoteGroup | null): string {
  return group ? `oklch(var(--group-lightness) 0.15 ${group.hue})` : 'var(--text-muted)';
}

/** Fiches reliées à une fiche, dans un sens ou dans l'autre. */
export function getLinkedNotes({ notes, links }: NoteGraph, noteId: number): LinkedNote[] {
  return links.flatMap(({ sourceId, targetId, reason }) => {
    if (sourceId !== noteId && targetId !== noteId) return [];
    const otherId = sourceId === noteId ? targetId : sourceId;
    const note = notes.find(({ id }) => id === otherId);
    return note ? [{ note, reason }] : [];
  });
}

/** Nombre entre 0 et 1, bien réparti : 1 → 0,5 ; 2 → 0,25 ; 3 → 0,75… */
function spread(index: number): number {
  let result = 0;
  for (let rest = index, part = 0.5; rest > 0; rest = Math.floor(rest / 2), part /= 2) {
    result += (rest % 2) * part;
  }
  return result;
}

/** Direction propre à un identifiant : une nouvelle fiche ne déplace pas les autres. */
function getDirection(id: number): Point3D {
  const y = spread(id) * 2 - 1;
  const radius = Math.sqrt(1 - y * y);
  const angle = id * GRAPH.goldenAngle;
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
}

/** Place de chaque fiche : autour du centre de son groupe, ou à l'écart si elle n'en a pas. */
export function getPositions(notes: GraphNote[]): Map<number, Point3D> {
  const groupSizes = Map.groupBy(notes, ({ group }) => group?.id);

  return new Map(
    notes.map(({ id, group }) => {
      const direction = getDirection(id);
      if (!group) return [id, direction.map((v) => v * GRAPH.lonelyDistance) as Point3D];

      const center = getDirection(group.id);
      const size = groupSizes.get(group.id)?.length ?? 1;
      const radius = GRAPH.noteSpacing * Math.cbrt(size);
      return [
        id,
        center.map((v, axis) => v * GRAPH.groupDistance + direction[axis]! * radius) as Point3D,
      ];
    }),
  );
}
