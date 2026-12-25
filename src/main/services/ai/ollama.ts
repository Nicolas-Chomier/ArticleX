import { OLLAMA } from '../../constants';
import type { AiConnector } from './types';

/** Appelle Ollama et traduit les pannes en messages affichables. */
async function callOllama(path: string, timeoutMs: number, body?: object): Promise<Response> {
  try {
    return await fetch(`${OLLAMA.baseUrl}${path}`, {
      method: body ? 'POST' : 'GET',
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (cause) {
    const isTimeout = cause instanceof Error && cause.name === 'TimeoutError';
    const message = isTimeout
      ? 'Ollama met trop de temps à répondre.'
      : "Ollama ne répond pas. Vérifie qu'il est lancé.";
    throw new Error(message, { cause });
  }
}

/** Format conseillé pour TranslateGemma, compris aussi par les modèles généralistes. */
const buildPrompt = (text: string) =>
  `You are a professional English (en) to French (fr) translator. Translate the title or abstract of a scientific article accurately. Keep acronyms, model names, numbers and LaTeX unchanged.
Produce only the French translation, without any additional explanations or commentary. Please translate the following English text into French:


${text}`;

/** Ollama, joint par son API locale : https://docs.ollama.com/api */
export const ollama: AiConnector = {
  async listModels() {
    const response = await callOllama('/api/tags', OLLAMA.checkTimeoutMs);
    if (!response.ok) throw new Error(`Ollama a répondu avec une erreur ${response.status}.`);

    const body = (await response.json().catch(() => null)) as {
      models?: { name: string }[];
    } | null;
    if (!Array.isArray(body?.models)) throw new Error("Réponse d'Ollama illisible.");
    return body.models.map((model) => model.name);
  },

  async translate(model, text) {
    const response = await callOllama('/api/chat', OLLAMA.translateTimeoutMs, {
      model,
      messages: [{ role: 'user', content: buildPrompt(text) }],
      stream: false,
      think: false,
      options: { temperature: 0, num_ctx: OLLAMA.contextLength },
    });
    if (response.status === 404) throw new Error(`Le modèle ${model} n'est pas installé.`);
    if (!response.ok) throw new Error(`Ollama a répondu avec une erreur ${response.status}.`);

    const body = (await response.json().catch(() => null)) as {
      message?: { content?: string };
      done_reason?: string;
    } | null;
    const translation = body?.message?.content?.trim();
    // L'original sera remplacé : une traduction vide ou coupée ne doit pas passer.
    if (!translation || body?.done_reason !== 'stop') throw new Error('Traduction incomplète.');
    return translation;
  },
};
