/** Période de recherche, en jours. */
export const PERIOD_MIN = 1;
export const PERIOD_MAX = 10;
export const PERIOD_DEFAULT = 3;

export function isPeriod(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= PERIOD_MIN && Number(value) <= PERIOD_MAX;
}
