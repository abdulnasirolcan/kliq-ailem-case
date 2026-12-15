import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/shared/api';

import type { ApprovalDecision, ChildTransactions } from '../model/types';

const transactionsKey = (childId: string) => ['transactions', childId] as const;

export const useTransactions = (childId: string) =>
  useQuery({
    queryKey: transactionsKey(childId),
    queryFn: async ({ signal }) =>
      (await apiClient.get<ChildTransactions>(`/children/${childId}/transactions`, { signal }))
        .data,
  });

interface DecisionRequest {
  transactionIds: string[];
  decision: ApprovalDecision;
}

export function useDecideTransactions(childId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: DecisionRequest) =>
      (
        await apiClient.post<ChildTransactions>(
          `/children/${childId}/transactions/decisions`,
          request,
        )
      ).data,
    onSuccess: (updated) => queryClient.setQueryData(transactionsKey(childId), updated),
  });
}
