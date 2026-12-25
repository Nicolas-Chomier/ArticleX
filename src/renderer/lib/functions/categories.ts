import { CATEGORIES, isCategoryId, type CategoryId } from '../../../shared/categories';
import { DEFAULT_CATEGORIES } from '../constants/filters';
import { STORAGE_KEYS } from '../constants/storage';
import { readList, writeList } from './storage';

/** Catégories choisies dans les paramètres, sinon l'IA. */
export function getCategories(): CategoryId[] {
  return readList(STORAGE_KEYS.categories, isCategoryId, DEFAULT_CATEGORIES);
}

export function setCategories(categories: CategoryId[]): void {
  writeList(STORAGE_KEYS.categories, categories);
}

/** Étiquettes d'une carte : les catégories cochées d'abord, puis les autres. */
export function getCategoryTags(articleCategories: string[], selected: CategoryId[]) {
  const tags = articleCategories.map((id) => ({
    id,
    label: CATEGORIES.find((category) => category.id === id)?.label ?? id,
    isSelected: selected.some((category) => category === id),
  }));
  return tags.sort((a, b) => Number(b.isSelected) - Number(a.isSelected));
}
