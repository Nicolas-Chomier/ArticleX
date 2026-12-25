import { getKeywords, setKeywords } from '../lib/functions/keywords';
import { useSetting } from './useSetting';

/** Mots-clés choisis. */
export function useKeywords() {
  const [keywords, changeKeywords] = useSetting(getKeywords, setKeywords);
  return { keywords, changeKeywords };
}
