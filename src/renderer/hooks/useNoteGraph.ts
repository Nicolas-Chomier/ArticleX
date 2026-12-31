import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { ANALYZE_KEY, NOTE_GRAPH_KEY } from '../lib/constants/notes';
import { getIpcErrorMessage } from '../lib/functions/errors';

/** Graphe des fiches. Si l'option est cochée, l'IA lit les nouvelles fiches, lot après lot. */
export function useNoteGraph(isAiEnabled: boolean) {
  const queryClient = useQueryClient();

  // networkMode 'always' : la base et Ollama marchent aussi sans connexion.
  const { data: graph, isError } = useQuery({
    queryKey: [NOTE_GRAPH_KEY],
    queryFn: () => window.api.noteGraph.get(),
    networkMode: 'always',
  });

  const {
    mutate: analyze,
    error,
    reset,
  } = useMutation({
    mutationKey: [ANALYZE_KEY],
    mutationFn: () => window.api.noteGraph.analyze(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [NOTE_GRAPH_KEY] }),
    networkMode: 'always',
  });

  // Lu dans le cache : reste juste si on quitte la page pendant que l'IA réfléchit.
  const isAnalyzing = useIsMutating({ mutationKey: [ANALYZE_KEY] }) > 0;
  const pendingCount = graph?.pendingCount ?? 0;
  const shouldAnalyze = isAiEnabled && pendingCount > 0 && !isAnalyzing && !error;

  // Après une erreur, on attend que l'utilisateur réessaie.
  useEffect(() => {
    if (shouldAnalyze) analyze();
  }, [shouldAnalyze, analyze]);

  return {
    graph,
    isError,
    pendingCount,
    isAnalyzing,
    analyzeError: isAiEnabled && error ? getIpcErrorMessage(error) : null,
    retry: reset,
  };
}
