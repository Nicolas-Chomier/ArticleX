/** Vérifications communes des données venant du renderer. */
export const isText = (value: unknown): value is string =>
  typeof value === 'string' && value !== '';

export const isDate = (value: unknown): value is string =>
  isText(value) && !Number.isNaN(Date.parse(value));
