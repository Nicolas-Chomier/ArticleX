import {
  AI_CONNECTORS,
  type AiConnectorId,
  type AiConnectorState,
  isAiConnectorId,
} from '../../shared/ai';
import { settingsRepo } from '../db/repositories/settings.repo';
import { connectors } from './ai/connectors';
import type { AiConnector, AiRequest } from './ai/types';

const modelKey = (id: AiConnectorId) => `ai.${id}.model`;

/** Vérifie l'identifiant venant du renderer. */
function assertConnectorId(id: unknown): asserts id is AiConnectorId {
  if (!isAiConnectorId(id)) throw new Error('Connecteur inconnu.');
}

/** L'IA connectée : celle qui a un modèle choisi. */
function getConnected(): { connector: AiConnector; model: string } {
  for (const { id } of AI_CONNECTORS) {
    const model = settingsRepo.find(modelKey(id));
    if (model) return { connector: connectors[id], model };
  }
  throw new Error('Aucune IA connectée. Choisis un modèle dans les paramètres.');
}

export const aiService = {
  /** Contacte l'IA. Une IA injoignable est un état normal, pas une erreur. */
  async getState(id: AiConnectorId): Promise<AiConnectorState> {
    assertConnectorId(id);
    const savedModel = settingsRepo.find(modelKey(id));

    try {
      const models = await connectors[id].listModels();
      const isAvailable = savedModel !== null && models.includes(savedModel);
      return { error: null, models, selectedModel: isAvailable ? savedModel : null };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { error: message, models: [], selectedModel: savedModel };
    }
  },

  /** Connecte cette IA avec ce modèle, et déconnecte les autres : une seule à la fois. */
  saveModel(id: AiConnectorId, model: string): void {
    assertConnectorId(id);
    if (typeof model !== 'string' || model.trim() === '') throw new Error('Modèle invalide.');
    for (const other of AI_CONNECTORS) {
      if (other.id !== id) settingsRepo.delete(modelKey(other.id));
    }
    settingsRepo.save(modelKey(id), model);
  },

  /** Traduit un texte anglais en français avec l'IA connectée. */
  async translate(text: string): Promise<string> {
    const { connector, model } = getConnected();
    return connector.translate(model, text);
  },

  /** Pose une question à l'IA connectée. */
  async complete(request: AiRequest): Promise<string> {
    const { connector, model } = getConnected();
    return connector.complete(model, request);
  },
};
