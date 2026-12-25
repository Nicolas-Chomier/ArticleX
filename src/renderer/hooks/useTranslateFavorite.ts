import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query';
import { FAVORITES_KEY, TRANSLATE_KEY } from '../lib/constants/articles';
import { getIpcErrorMessage } from '../lib/functions/errors';

/** Traduit un favori avec l'IA connectée, puis recharge la liste des favoris. */
export function useTranslateFavorite(id: string) {
  const queryClient = useQueryClient();

  const { mutate, error } = useMutation({
    mutationKey: [TRANSLATE_KEY, id],
    mutationFn: () => window.api.favorites.translate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [FAVORITES_KEY] }),
    networkMode: 'always',
  });

  // Lus dans le cache : restent justes si on quitte la page pendant une traduction.
  const isTranslating = useIsMutating({ mutationKey: [TRANSLATE_KEY, id] }) > 0;
  const isBusy = useIsMutating({ mutationKey: [TRANSLATE_KEY] }) > 0;

  return {
    translate: () => mutate(),
    isTranslating,
    /** Vrai si une carte, celle-ci ou une autre, est en cours de traduction. */
    isBusy,
    error: error && getIpcErrorMessage(error),
  };
}
