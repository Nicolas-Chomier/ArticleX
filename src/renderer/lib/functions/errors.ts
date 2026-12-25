/** Retire le préfixe ajouté par Electron : `Error invoking remote method '…': Error: `. */
export function getIpcErrorMessage(error: Error): string {
  return error.message.replace(/^Error invoking remote method '[^']*': (Error: )?/, '');
}
