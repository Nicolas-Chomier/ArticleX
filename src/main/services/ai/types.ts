/** Contrat commun : le reste de l'app ne sait pas comment chaque IA est jointe. */
export interface AiConnector {
  /** Modèles disponibles. Échoue avec un message affichable si l'IA n'est pas joignable. */
  listModels(): Promise<string[]>;
  /** Traduit un texte anglais en français. Échoue plutôt que de renvoyer un texte incomplet. */
  translate(model: string, text: string): Promise<string>;
}
