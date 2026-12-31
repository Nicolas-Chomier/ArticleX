import { useState } from 'react';

/** Copie un texte, et dit brièvement si ça a marché. */
export function useCopyText() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
    setTimeout(() => setStatus('idle'), 1500);
  }

  return { status, copy };
}
