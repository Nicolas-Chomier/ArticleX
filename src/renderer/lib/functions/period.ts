import { isPeriod, PERIOD_DEFAULT } from '../../../shared/period';
import { STORAGE_KEYS } from '../constants/storage';

/** Période choisie dans les paramètres (en jours), sinon la valeur par défaut. */
export function getPeriod(): number {
  const saved = Number(localStorage.getItem(STORAGE_KEYS.period));
  return isPeriod(saved) ? saved : PERIOD_DEFAULT;
}

export function setPeriod(days: number): void {
  localStorage.setItem(STORAGE_KEYS.period, String(days));
}
