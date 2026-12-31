/** Vérifications communes des données venant du renderer. */
export const isText = (value: unknown): value is string =>
  typeof value === 'string' && value !== '';

/** Identifiant numérique d'une ligne en base. */
export const isId = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) > 0;

export const isDate = (value: unknown): value is string =>
  isText(value) && !Number.isNaN(Date.parse(value));
