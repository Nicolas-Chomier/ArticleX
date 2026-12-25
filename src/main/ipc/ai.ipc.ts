import type { AiConnectorId } from '../../shared/ai';
import { IPC } from '../../shared/ipc';
import { aiService } from '../services/ai.service';
import { secureHandle } from './secure';

export function registerAiIpc(): void {
  secureHandle(IPC.ai.getState, (_event, id: AiConnectorId) => aiService.getState(id));
  secureHandle(IPC.ai.saveModel, (_event, id: AiConnectorId, model: string) =>
    aiService.saveModel(id, model),
  );
}
