import { getPeriod, setPeriod } from '../lib/functions/period';
import { useSetting } from './useSetting';

/** Période choisie, en jours. */
export function usePeriod() {
  const [periodDays, changePeriod] = useSetting(getPeriod, setPeriod);
  return { periodDays, changePeriod };
}
