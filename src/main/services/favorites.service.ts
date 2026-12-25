import type { Article } from '../../shared/types';
import { favoritesRepo } from '../db/repositories/favorites.repo';
import { aiService } from './ai.service';

const isText = (value: unknown): value is string => typeof value === 'string' && value !== '';
const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isText);

/** Vérifie la fiche venant du renderer : une ligne incomplète casserait l'affichage des favoris. */
function isArticle(value: Article | null | undefined): value is Article {
  return (
    !!value &&
    [value.id, value.title, value.url, value.pdfUrl].every(isText) &&
    typeof value.summary === 'string' &&
    isTextList(value.authors) &&
    isTextList(value.categories) &&
    isText(value.publishedAt) &&
    !Number.isNaN(Date.parse(value.publishedAt))
  );
}

export const favoritesService = {
  list(): Article[] {
    return favoritesRepo.findAll();
  },

  /** Enregistre toute la fiche : le favori reste lisible sans rappeler arXiv. */
  add(article: Article): void {
    if (!isArticle(article)) throw new Error('Article invalide.');
    favoritesRepo.insert(article);
  },

  remove(id: string): void {
    if (!isText(id)) throw new Error('Identifiant invalide.');
    favoritesRepo.delete(id);
  },

  /** Traduit le titre et le résumé, et n'écrit en base que si les deux ont réussi. */
  async translate(id: string): Promise<void> {
    if (!isText(id)) throw new Error('Identifiant invalide.');
    const favorite = favoritesRepo.findById(id);
    if (!favorite) throw new Error('Favori introuvable.');
    if (favorite.isTranslated) return;

    const title = await aiService.translate(favorite.title);
    const summary = favorite.summary && (await aiService.translate(favorite.summary));
    favoritesRepo.saveTranslation(id, title, summary);
  },
};
