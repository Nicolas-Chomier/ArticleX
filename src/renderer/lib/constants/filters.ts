import { CATEGORIES, type CategoryId } from '../../../shared/categories';
import type { KeywordId } from '../../../shared/keywords';

/** Cases à cocher des catégories, avec leur code arXiv à droite. */
export const CATEGORY_OPTIONS = CATEGORIES.map(({ id, label }) => ({ id, label, hint: id }));

export const DEFAULT_CATEGORIES: CategoryId[] = ['cs.AI', 'cs.LG', 'cs.CL'];

export const DEFAULT_KEYWORDS: KeywordId[] = [
  'llm',
  'rag',
  'agents',
  'harness',
  'fine-tuning',
  'claude-code',
];
