import { NEWS_FEEDS, type NewsFeedId } from '../../../shared/news';

/** Tous les sites sont cochés au départ. */
export const DEFAULT_NEWS_FEEDS: NewsFeedId[] = NEWS_FEEDS.map(({ id }) => id);

/** Case du filtre IA dans les paramètres. */
export const AI_ONLY_OPTION = { id: 'ai-only', label: "Seulement l'IA" } as const;

/** Sigles cherchés en majuscules seulement : « ai » trouverait « j'ai ». */
export const AI_ACRONYMS = ['IA', 'AI'];

/** Autres mots qui signalent une actu sur l'IA, au singulier et sans tenir compte des majuscules. */
export const AI_TERMS = [
  'intelligence artificielle',
  'machine learning',
  'deep learning',
  'modèle de langage',
  'réseau de neurones',
  'chatbot',
  'LLM',
  'GPT',
  'ChatGPT',
  'OpenAI',
  'Claude',
  'Anthropic',
  'Gemini',
  'Mistral',
  'Copilot',
  'DeepSeek',
  'Qwen',
  'Llama',
  'Ollama',
  'Grok',
  'Hugging Face',
  'Midjourney',
];

/** Nombre d'actus lues retenues : les plus anciennes sont oubliées. */
export const MAX_READ_NEWS = 500;

/** Durée pendant laquelle les flux RSS ne sont pas retéléchargés. */
export const NEWS_CACHE_MS = 15 * 60 * 1000;

/** Clés du cache TanStack Query. */
export const NEWS_KEY = 'news';
export const NEWS_FAVORITES_KEY = 'news-favorites';
