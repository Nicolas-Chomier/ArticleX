import { getAiOnly, setAiOnly } from '../lib/functions/news';
import { useSetting } from './useSetting';

/** Vrai si l'accueil ne garde que les actus sur l'IA. */
export function useAiOnly() {
  const [isAiOnly, changeAiOnly] = useSetting(getAiOnly, setAiOnly);
  return { isAiOnly, changeAiOnly };
}
