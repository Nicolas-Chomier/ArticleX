/** Connecteurs IA proposés dans les paramètres. */
export const AI_CONNECTORS = [
  { id: 'ollama', label: 'Ollama' },
  { id: 'claude-code', label: 'Claude Code' },
] as const;

export type AiConnectorInfo = (typeof AI_CONNECTORS)[number];
export type AiConnectorId = AiConnectorInfo['id'];

export function isAiConnectorId(value: unknown): value is AiConnectorId {
  return AI_CONNECTORS.some((connector) => connector.id === value);
}

/** État d'un connecteur au moment de la vérification. */
export interface AiConnectorState {
  /** Message à afficher si la connexion a échoué, sinon `null`. */
  error: string | null;
  /** Modèles disponibles, vide si la connexion a échoué. */
  models: string[];
  /** Modèle choisi : c'est l'IA connectée. `null` si aucun, ou s'il n'est plus disponible. */
  selectedModel: string | null;
}
