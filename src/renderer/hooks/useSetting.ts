import { useState } from 'react';

/** Réglage relu à l'ouverture de la page et mémorisé à chaque changement. */
export function useSetting<T>(read: () => T, write: (value: T) => void) {
  const [value, setValue] = useState(read);

  function changeValue(next: T) {
    write(next);
    setValue(next);
  }

  return [value, changeValue] as const;
}
