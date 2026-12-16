import { useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient, queryKeys, useExclusiveMutation } from '@/shared/api';

import type { Wallet } from '../model/types';

export const useWallet = () =>
  useQuery({
    queryKey: queryKeys.wallet,
    queryFn: async ({ signal }) => (await apiClient.get<Wallet>('/wallet', { signal })).data,
  });

interface Allowance {
  childId: string;
  amount: number;
}

export function useSendAllowance() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['send-allowance'],
    mutationFn: async ({ childId, amount }: Allowance) =>
      (await apiClient.post<Wallet>(`/children/${childId}/allowances`, { amount })).data,
    onSuccess: (wallet, { childId }) => {
      queryClient.setQueryData(queryKeys.wallet, wallet);
      void queryClient.invalidateQueries({ queryKey: queryKeys.children });
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions(childId) });
    },
  });
}
