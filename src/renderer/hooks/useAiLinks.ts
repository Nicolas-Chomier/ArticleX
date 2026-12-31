import { getAiLinks, setAiLinks } from '../lib/functions/notes';
import { useSetting } from './useSetting';

/** Vrai si l'IA peut lire les fiches pour les relier. */
export function useAiLinks() {
  const [isAiLinks, changeAiLinks] = useSetting(getAiLinks, setAiLinks);
  return { isAiLinks, changeAiLinks };
}
