import type { AiConnectorId } from '../../../shared/ai';
import { claudeCode } from './claudeCode';
import { ollama } from './ollama';
import type { AiConnector } from './types';

/** Le code de chaque connecteur proposé dans shared/ai.ts. */
export const connectors: Record<AiConnectorId, AiConnector> = {
  ollama,
  'claude-code': claudeCode,
};
