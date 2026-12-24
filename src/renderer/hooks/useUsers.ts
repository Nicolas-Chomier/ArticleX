import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewUser } from '../../shared/types';

/** Données SQLite : renderer → window.api → IPC → service → repository → better-sqlite3. */
const usersKey = ['users'] as const;

export function useUsers() {
  return useQuery({
    queryKey: usersKey,
    queryFn: () => window.api.users.list(),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewUser) => window.api.users.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey }),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => window.api.users.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey }),
  });
}
