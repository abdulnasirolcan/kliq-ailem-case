import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient, queryKeys, useExclusiveMutation, withIdempotencyKey } from '@/shared/api';

import type { ApprovalDecision, ChildTransactions, Receipt } from '../model/types';

export const transactionsQuery = (childId: string) =>
  queryOptions({
    queryKey: queryKeys.transactions(childId),
    queryFn: async ({ signal }) =>
      (await apiClient.get<ChildTransactions>(`/children/${childId}/transactions`, { signal }))
        .data,
  });

export const useTransactions = (childId: string) => useQuery(transactionsQuery(childId));

export const usePendingApprovalCount = (childId: string): number =>
  useQuery({
    ...transactionsQuery(childId),
    select: ({ summary }) => summary.pendingApprovalCount,
  }).data ?? 0;

export const useReceipt = (transactionId: string, childId?: string) =>
  useQuery({
    queryKey: queryKeys.receipt(transactionId, childId),
    queryFn: async ({ signal }) =>
      (
        await apiClient.get<Receipt>(
          `${childId ? `/children/${childId}` : '/wallet'}/transactions/${transactionId}/receipt`,
          { signal },
        )
      ).data,
    staleTime: Infinity,
  });

interface DecisionRequest {
  transactionIds: string[];
  decision: ApprovalDecision;
}

export function useDecideTransactions(childId: string) {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['decide-transactions', childId],
    mutationFn: async (request: DecisionRequest, key: string) =>
      (
        await apiClient.post<ChildTransactions>(
          `/children/${childId}/transactions/decisions`,
          request,
          withIdempotencyKey(key),
        )
      ).data,
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.transactions(childId), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.children });
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions(childId) });
    },
  });
}
