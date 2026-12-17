import { useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient, queryKeys, useExclusiveMutation, withIdempotencyKey } from '@/shared/api';

import type { CardCancellation, ChildPermissions, PermissionUpdate } from '../model/types';

export const usePermissions = (childId: string) =>
  useQuery({
    queryKey: queryKeys.permissions(childId),
    queryFn: async ({ signal }) =>
      (await apiClient.get<ChildPermissions>(`/children/${childId}/permissions`, { signal })).data,
  });

export function useSavePermissions(childId: string) {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['save-permissions', childId],
    mutationFn: async (update: PermissionUpdate, key: string) =>
      (
        await apiClient.put<ChildPermissions>(
          `/children/${childId}/permissions`,
          update,
          withIdempotencyKey(key),
        )
      ).data,
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.permissions(childId), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.children });
    },
  });
}

export function useCancelCard(childId: string) {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['cancel-card', childId],
    mutationFn: async ({ cardId, reason }: CardCancellation, key: string) =>
      (
        await apiClient.post<ChildPermissions>(
          `/children/${childId}/cards/${cardId}/cancellation`,
          { reason },
          withIdempotencyKey(key),
        )
      ).data,
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.permissions(childId), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.children });
    },
  });
}
