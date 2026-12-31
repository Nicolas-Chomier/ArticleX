/** Question libre posée à une IA. */
export interface AiRequest {
  /** Consignes de l'app, séparées du texte à traiter. */
  system: string;
  prompt: string;
  /** Forme du JSON attendu, imposée par les IA qui savent le faire. */
  schema: object;
}

/** Contrat commun : le reste de l'app ne sait pas comment chaque IA est jointe. */
export interface AiConnector {
  /** Modèles disponibles. Échoue avec un message affichable si l'IA n'est pas joignable. */
  listModels(): Promise<string[]>;
  /** Traduit un texte anglais en français. Échoue plutôt que de renvoyer un texte incomplet. */
  translate(model: string, text: string): Promise<string>;
  /** Répond à une question. Échoue plutôt que de renvoyer une réponse coupée. */
  complete(model: string, request: AiRequest): Promise<string>;
}
