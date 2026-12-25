/** Ex. : `Vérification…`, `Connecté`, `Disponible`, `Indisponible` */
export function formatAiStatus(
  isChecking: boolean,
  isAvailable: boolean,
  isConnected: boolean,
): string {
  if (isChecking) return 'Vérification…';
  if (isConnected) return 'Connecté';
  return isAvailable ? 'Disponible' : 'Indisponible';
}
