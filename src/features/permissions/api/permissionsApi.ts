import { useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient, queryKeys, useExclusiveMutation } from '@/shared/api';

import type { ChildPermissions, PermissionValues } from '../model/types';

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
    mutationFn: async (values: PermissionValues) =>
      (await apiClient.put<ChildPermissions>(`/children/${childId}/permissions`, values)).data,
    onSuccess: (updated) => queryClient.setQueryData(queryKeys.permissions(childId), updated),
  });
}
