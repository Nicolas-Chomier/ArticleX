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

interface ChatOptions {
  messages: { role: 'system' | 'user'; content: string }[];
  contextLength: number;
  /** Forme du JSON imposée à la réponse : https://docs.ollama.com/capabilities/structured-outputs */
  format?: object;
}

/** Envoie une conversation, et vérifie que la réponse est entière. */
async function chat(
  model: string,
  { messages, contextLength, format }: ChatOptions,
): Promise<string> {
  const response = await callOllama('/api/chat', OLLAMA.answerTimeoutMs, {
    model,
    messages,
    format,
    stream: false,
    think: false,
    options: { temperature: 0, num_ctx: contextLength },
  });
  if (response.status === 404) throw new Error(`Le modèle ${model} n'est pas installé.`);
  if (!response.ok) throw new Error(`Ollama a répondu avec une erreur ${response.status}.`);

  const body = (await response.json().catch(() => null)) as {
    message?: { content?: string };
    done_reason?: string;
  } | null;
  // Une réponse vide ou coupée ne doit pas être enregistrée.
  const answer = body?.message?.content?.trim();
  if (!answer || body?.done_reason !== 'stop') throw new Error("Réponse incomplète d'Ollama.");
  return answer;
}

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

  translate(model, text) {
    return chat(model, {
      messages: [{ role: 'user', content: buildPrompt(text) }],
      contextLength: OLLAMA.translateContextLength,
    });
  },

  complete(model, { system, prompt, schema }) {
    return chat(model, {
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      contextLength: OLLAMA.completeContextLength,
      format: schema,
    });
  },
};
