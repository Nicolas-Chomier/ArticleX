/** Lit une liste du localStorage en ignorant les valeurs inconnues ; `fallback` si rien d'enregistré. */
export function readList<T>(
  key: string,
  isValid: (value: unknown) => value is T,
  fallback: T[],
): T[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (Array.isArray(saved)) return saved.filter(isValid);
  } catch {
    // Valeur illisible : on repart du choix par défaut.
  }
  return fallback;
}

export function writeList<T>(key: string, list: T[]): void {
  localStorage.setItem(key, JSON.stringify(list));
}
