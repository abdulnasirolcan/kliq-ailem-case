import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/shared/api';

import type { ChildrenData, ResultModalContent } from '../model/types';

const childrenKey = ['children'] as const;

export const useChildren = () =>
  useQuery({
    queryKey: childrenKey,
    queryFn: async ({ signal }) =>
      (await apiClient.get<ChildrenData>('/children', { signal })).data,
  });

export function useAddChild() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (childId: string) =>
      (await apiClient.post<ResultModalContent>('/children', { childId })).data,
    onSuccess: ({ type }) => {
      if (type === 'SUCCESS') void queryClient.invalidateQueries({ queryKey: childrenKey });
    },
  });
}

export function useRemoveChild() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (childId: string) => {
      await apiClient.delete(`/children/${childId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: childrenKey }),
  });
}
