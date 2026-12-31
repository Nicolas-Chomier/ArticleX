/** Ce que l'utilisateur écrit dans une fiche. */
export interface NoteInput {
  /** Vide : la première ligne du contenu sert de titre. */
  title: string;
  content: string;
}

/** Fiche de la page Mémo : note, prompt, résumé d'article… */
export interface Note extends NoteInput {
  id: number;
  /** Dates ISO en UTC. */
  createdAt: string;
  updatedAt: string;
}

/** Groupe créé par l'IA, qui choisit son nom et sa couleur. */
export interface NoteGroup {
  id: number;
  name: string;
  /** Teinte de 0 à 359 : la page l'adapte au thème clair ou sombre. */
  hue: number;
}

export interface GraphNote extends NoteInput {
  id: number;
  /** `null` si l'IA n'a pas encore lu la fiche. */
  group: NoteGroup | null;
}

export interface NoteLink {
  sourceId: number;
  targetId: number;
  /** Pourquoi l'IA relie ces deux fiches. */
  reason: string;
}

export interface NoteGraph {
  notes: GraphNote[];
  links: NoteLink[];
  /** Fiches nouvelles ou modifiées, que l'IA doit encore lire. */
  pendingCount: number;
}
