/** Dessin du graphe en 3D. Les distances sont dans l'unité du graphe, puis mises à l'échelle. */
export const GRAPH = {
  viewSize: 400, // largeur du graphe visible sans zoom
  perspective: 620, // distance de l'œil : plus petit, plus d'effet de profondeur
  groupDistance: 150, // du centre du graphe au centre d'un groupe
  noteSpacing: 34, // rayon d'un groupe d'une seule fiche, agrandi avec le nombre de fiches
  lonelyDistance: 190, // fiches que l'IA n'a pas encore lues
  spinSpeed: 0.0014, // radians par image
  dragSpeed: 0.006, // radians par pixel
  maxTilt: 1.2,
  minZoom: 0.6,
  maxZoom: 2.6,
  pulseMs: 2600, // trajet d'un point lumineux le long d'un lien de la fiche ouverte
  labelGap: 20, // en pixels, entre deux noms
  moveSpeed: 0.06, // part du chemin parcourue à chaque image vers la nouvelle place
  clickRadius: 22, // en pixels, autour d'un point
  clickTolerance: 5, // en pixels : au-delà, c'est un glissement
  goldenAngle: Math.PI * (3 - Math.sqrt(5)),
} as const;
