import { isCategoryId } from '../../shared/categories';
import { isKeywordId } from '../../shared/keywords';
import { isPeriod } from '../../shared/period';
import type { ArticleFilters, ArticlesPage } from '../../shared/types';
import { ARXIV } from '../constants';
import { buildUrl, fetchXml, parseArticles } from './arxiv';

export const articlesService = {
  /**
   * Articles de la période, du plus récent au plus ancien, présents dans au moins une des
   * catégories et contenant au moins un des mots-clés (aucun mot-clé = pas de filtre).
   */
  async list(filters: ArticleFilters, page: number): Promise<ArticlesPage> {
    const { categories, keywords, periodDays } = filters ?? {};
    if (!Array.isArray(categories) || !categories.length || !categories.every(isCategoryId)) {
      throw new Error('Catégories invalides.');
    }
    if (!Array.isArray(keywords) || !keywords.every(isKeywordId)) {
      throw new Error('Mots-clés invalides.');
    }
    if (!isPeriod(periodDays)) throw new Error('Période invalide.');
    if (!Number.isInteger(page) || page < 0 || (page + 1) * ARXIV.pageSize > ARXIV.maxResults) {
      throw new Error('Page invalide.');
    }

    return parseArticles(await fetchXml(buildUrl({ categories, keywords, periodDays }, page)));
  },
};
