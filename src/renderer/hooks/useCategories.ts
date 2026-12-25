import { getCategories, setCategories } from '../lib/functions/categories';
import { useSetting } from './useSetting';

/** Catégories choisies. */
export function useCategories() {
  const [categories, changeCategories] = useSetting(getCategories, setCategories);
  return { categories, changeCategories };
}
