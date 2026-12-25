/**
 * Catégories arXiv proposées dans les paramètres : toute l'informatique (Computer Science),
 * celles proches de l'IA en premier. Pour en ajouter une, il suffit de compléter la liste.
 * https://arxiv.org/category_taxonomy
 */
export const CATEGORIES = [
  { id: 'cs.AI', label: 'Intelligence artificielle' },
  { id: 'cs.LG', label: 'Apprentissage automatique' },
  { id: 'cs.CL', label: 'Langage naturel' },
  { id: 'cs.CV', label: 'Vision par ordinateur' },
  { id: 'cs.RO', label: 'Robotique' },
  { id: 'cs.MA', label: 'Systèmes multi-agents' },
  { id: 'cs.NE', label: 'Réseaux de neurones et évolution' },
  { id: 'cs.IR', label: "Recherche d'information" },
  { id: 'cs.HC', label: 'Interaction humain-machine' },
  { id: 'stat.ML', label: 'Apprentissage statistique' },
  { id: 'cs.DS', label: 'Algorithmes et structures de données' },
  // cs.NA et cs.SY sont des alias : l'API ne trouve les articles qu'avec math.NA et eess.SY.
  { id: 'math.NA', label: 'Analyse numérique' },
  { id: 'cs.AR', label: 'Architecture matérielle' },
  { id: 'cs.DB', label: 'Bases de données' },
  { id: 'cs.DL', label: 'Bibliothèques numériques' },
  { id: 'cs.SC', label: 'Calcul formel' },
  { id: 'cs.DC', label: 'Calcul parallèle et distribué' },
  { id: 'cs.CC', label: 'Complexité algorithmique' },
  { id: 'cs.CR', label: 'Cryptographie et sécurité' },
  { id: 'cs.SE', label: 'Génie logiciel' },
  { id: 'cs.CG', label: 'Géométrie algorithmique' },
  { id: 'cs.GR', label: 'Infographie' },
  { id: 'cs.CY', label: 'Informatique et société' },
  { id: 'cs.CE', label: 'Ingénierie, finance et sciences' },
  { id: 'cs.PL', label: 'Langages de programmation' },
  { id: 'cs.FL', label: 'Langages formels et automates' },
  { id: 'cs.GL', label: 'Littérature générale' },
  { id: 'cs.LO', label: 'Logique' },
  { id: 'cs.MS', label: 'Logiciels mathématiques' },
  { id: 'cs.DM', label: 'Mathématiques discrètes' },
  { id: 'cs.MM', label: 'Multimédia' },
  { id: 'cs.PF', label: 'Performance' },
  { id: 'cs.NI', label: 'Réseaux et Internet' },
  { id: 'cs.SI', label: 'Réseaux sociaux et information' },
  { id: 'cs.SD', label: 'Son' },
  { id: 'eess.SY', label: 'Systèmes et contrôle' },
  { id: 'cs.OS', label: "Systèmes d'exploitation" },
  { id: 'cs.ET', label: 'Technologies émergentes' },
  { id: 'cs.IT', label: "Théorie de l'information" },
  { id: 'cs.GT', label: 'Théorie des jeux' },
  { id: 'cs.OH', label: 'Autres' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value);
}
