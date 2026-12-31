import type { AiConnectorId, AiConnectorState } from './ai';
import type { NewsFeedId } from './news';
import type { Note, NoteGraph, NoteInput } from './notes';
import type { Article, ArticleFilters, ArticlesPage, NewsItem } from './types';

/**
 * Noms des canaux IPC : source unique, utilisée par le main et le preload.
 * Convention : `domaine:action`.
 */
export const IPC = {
  window: {
    minimize: 'window:minimize',
    toggleMaximize: 'window:toggle-maximize',
    close: 'window:close',
    maximizedChange: 'window:maximized-change',
  },
  articles: {
    list: 'articles:list',
  },
  news: {
    list: 'news:list',
  },
  favorites: {
    list: 'favorites:list',
    add: 'favorites:add',
    remove: 'favorites:remove',
    translate: 'favorites:translate',
  },
  newsFavorites: {
    list: 'news-favorites:list',
    add: 'news-favorites:add',
    remove: 'news-favorites:remove',
  },
  notes: {
    list: 'notes:list',
    add: 'notes:add',
    update: 'notes:update',
    remove: 'notes:remove',
    restore: 'notes:restore',
  },
  noteGraph: {
    get: 'note-graph:get',
    analyze: 'note-graph:analyze',
  },
  ai: {
    getState: 'ai:get-state',
    saveModel: 'ai:save-model',
  },
} as const;

/**
 * API exposée au renderer via `window.api` (cf. src/preload/index.ts).
 * C'est le seul point d'entrée du renderer vers le process principal.
 */
export interface Api {
  window: {
    minimize(): void;
    toggleMaximize(): void;
    close(): void;
    /** Appelé quand la fenêtre est agrandie ou restaurée. */
    onMaximizedChange(callback: (maximized: boolean) => void): void;
  };
  articles: {
    /** Articles arXiv récents correspondant aux filtres. `page` commence à 0. */
    list(filters: ArticleFilters, page: number): Promise<ArticlesPage>;
  };
  news: {
    /** Actus des sites choisis, de la plus récente à la plus ancienne. */
    list(feedIds: NewsFeedId[]): Promise<NewsItem[]>;
  };
  favorites: {
    /** Tous les favoris, du dernier ajouté au plus ancien. */
    list(): Promise<Article[]>;
    add(article: Article): Promise<void>;
    remove(id: string): Promise<void>;
    /** Remplace en base le titre et le résumé par leur traduction française. */
    translate(id: string): Promise<void>;
  };
  newsFavorites: {
    /** Toutes les actus en favori, de la dernière ajoutée à la plus ancienne. */
    list(): Promise<NewsItem[]>;
    add(item: NewsItem): Promise<void>;
    remove(url: string): Promise<void>;
  };
  notes: {
    /** Toutes les fiches, de la dernière modifiée à la plus ancienne. */
    list(): Promise<Note[]>;
    add(input: NoteInput): Promise<void>;
    update(id: number, input: NoteInput): Promise<void>;
    remove(id: number): Promise<void>;
    /** Annule une suppression. */
    restore(note: Note): Promise<void>;
  };
  noteGraph: {
    /** Les fiches avec les groupes et les liens déjà trouvés par l'IA. */
    get(): Promise<NoteGraph>;
    /** Envoie à l'IA connectée le prochain lot de fiches nouvelles ou modifiées. */
    analyze(): Promise<void>;
  };
  ai: {
    /** Contacte l'IA et renvoie son état, même si elle est injoignable. */
    getState(id: AiConnectorId): Promise<AiConnectorState>;
    /** Connecte cette IA avec ce modèle, et déconnecte les autres. */
    saveModel(id: AiConnectorId, model: string): Promise<void>;
  };
}
