import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      // App desktop : pas de "focus" d'onglet comme sur le web.
      refetchOnWindowFocus: false,
    },
  },
});
