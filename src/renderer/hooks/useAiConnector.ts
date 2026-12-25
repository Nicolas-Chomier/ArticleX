import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AI_CONNECTORS, type AiConnectorId, type AiConnectorState } from '../../shared/ai';
import { AI_KEY } from '../lib/constants/ai';

/** État d'un connecteur IA : vérification de la connexion et choix du modèle. */
export function useAiConnector(id: AiConnectorId) {
  const queryClient = useQueryClient();
  const queryKey = [AI_KEY, id];

  // networkMode 'always' : une IA locale marche aussi sans connexion.
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey,
    queryFn: () => window.api.ai.getState(id),
    networkMode: 'always',
  });

  const save = useMutation({
    mutationFn: (model: string) => window.api.ai.saveModel(id, model),
    // Le cache est corrigé directement : pas besoin de recontacter l'IA.
    // Une seule IA à la fois : les autres perdent leur modèle.
    onSuccess: (_result, model) => {
      for (const connector of AI_CONNECTORS) {
        queryClient.setQueryData<AiConnectorState>(
          [AI_KEY, connector.id],
          (state) => state && { ...state, selectedModel: connector.id === id ? model : null },
        );
      }
    },
    networkMode: 'always',
  });

  const isAvailable = !isError && data?.error === null;

  return {
    models: data?.models ?? [],
    selectedModel: data?.selectedModel ?? null,
    error: isError ? 'Impossible de vérifier la connexion.' : (data?.error ?? null),
    /** L'IA répond, mais n'est pas forcément celle utilisée. */
    isAvailable,
    /** L'IA répond et c'est elle qui traduit. */
    isConnected: isAvailable && data.selectedModel !== null,
    isChecking: isFetching,
    check: refetch,
    saveModel: save.mutate,
    isSaving: save.isPending,
    isSaveError: save.isError,
  };
}
