import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient, queryKeys, useExclusiveMutation, withIdempotencyKey } from '@/shared/api';

import type {
  ChildInvitation,
  ChildrenData,
  FamilyContract,
  ResultModalContent,
} from '../model/types';

export const childrenQuery = queryOptions({
  queryKey: queryKeys.children,
  queryFn: async ({ signal }) => (await apiClient.get<ChildrenData>('/children', { signal })).data,
});

export const useChildren = () => useQuery(childrenQuery);

export const useContract = () =>
  useQuery({
    queryKey: queryKeys.contract,
    queryFn: async ({ signal }) =>
      (await apiClient.get<FamilyContract>('/contract', { signal })).data,
    staleTime: Infinity,
  });

export function useAddChild() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['add-child'],
    mutationFn: async (invitation: ChildInvitation, key: string) =>
      (await apiClient.post<ResultModalContent>('/children', invitation, withIdempotencyKey(key)))
        .data,
    onSuccess: ({ type }) => {
      if (type === 'SUCCESS') void queryClient.invalidateQueries({ queryKey: queryKeys.children });
    },
  });
}

export const useRemindChild = () =>
  useExclusiveMutation({
    mutationKey: ['remind-child'],
    mutationFn: async (childId: string, key: string) => {
      await apiClient.post(`/children/${childId}/reminders`, undefined, withIdempotencyKey(key));
    },
  });

export function useRemoveChild() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['remove-child'],
    mutationFn: async (childId: string, key: string) => {
      await apiClient.delete(`/children/${childId}`, withIdempotencyKey(key));
    },
    onSuccess: (_, childId) => {
      queryClient.removeQueries({ queryKey: queryKeys.transactions(childId) });
      queryClient.removeQueries({ queryKey: queryKeys.permissions(childId) });
      return queryClient.invalidateQueries({ queryKey: queryKeys.children });
    },
  });
}
