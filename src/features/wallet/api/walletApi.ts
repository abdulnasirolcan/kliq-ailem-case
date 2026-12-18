import { useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient, queryKeys, useExclusiveMutation, withIdempotencyKey } from '@/shared/api';

import type {
  Bill,
  MoneyRequests,
  NewMoneyRequest,
  NewTransfer,
  TopUp,
  TopUpOptions,
  TransferOptions,
  Wallet,
  WalletCard,
} from '../model/types';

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
    mutationFn: async ({ childId, amount }: Allowance, key: string) =>
      (
        await apiClient.post<Wallet>(
          `/children/${childId}/allowances`,
          { amount },
          withIdempotencyKey(key),
        )
      ).data,
    onSuccess: (wallet, { childId }) => {
      queryClient.setQueryData(queryKeys.wallet, wallet);
      void queryClient.invalidateQueries({ queryKey: queryKeys.children });
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions(childId) });
    },
  });
}

export const useTopUpOptions = () =>
  useQuery({
    queryKey: queryKeys.topUpOptions,
    queryFn: async ({ signal }) =>
      (await apiClient.get<TopUpOptions>('/wallet/top-up-options', { signal })).data,
  });

export function useTopUp() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['top-up'],
    mutationFn: async (topUp: TopUp, key: string) =>
      (await apiClient.post<Wallet>('/wallet/top-ups', topUp, withIdempotencyKey(key))).data,
    onSuccess: (wallet) => {
      queryClient.setQueryData(queryKeys.wallet, wallet);
    },
  });
}

export const useTransferOptions = () =>
  useQuery({
    queryKey: queryKeys.transferOptions,
    queryFn: async ({ signal }) =>
      (await apiClient.get<TransferOptions>('/wallet/transfer-options', { signal })).data,
  });

export function useSendTransfer() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['send-transfer'],
    mutationFn: async (transfer: NewTransfer, key: string) =>
      (await apiClient.post<Wallet>('/wallet/transfers', transfer, withIdempotencyKey(key))).data,
    onSuccess: (wallet) => {
      queryClient.setQueryData(queryKeys.wallet, wallet);
    },
  });
}

export const useMoneyRequests = () =>
  useQuery({
    queryKey: queryKeys.moneyRequests,
    queryFn: async ({ signal }) =>
      (await apiClient.get<MoneyRequests>('/wallet/money-requests', { signal })).data,
  });

export function useCreateMoneyRequest() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['create-money-request'],
    mutationFn: async (request: NewMoneyRequest, key: string) =>
      (
        await apiClient.post<MoneyRequests>(
          '/wallet/money-requests',
          request,
          withIdempotencyKey(key),
        )
      ).data,
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.moneyRequests, updated);
    },
  });
}

export function useCancelMoneyRequest() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['cancel-money-request'],
    mutationFn: async (requestId: string, key: string) =>
      (
        await apiClient.delete<MoneyRequests>(
          `/wallet/money-requests/${requestId}`,
          withIdempotencyKey(key),
        )
      ).data,
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.moneyRequests, updated);
    },
  });
}

export const useBills = () =>
  useQuery({
    queryKey: queryKeys.bills,
    queryFn: async ({ signal }) => (await apiClient.get<Bill[]>('/wallet/bills', { signal })).data,
  });

export function usePayBill() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['pay-bill'],
    mutationFn: async (billId: string, key: string) =>
      (
        await apiClient.post<Wallet>(
          `/wallet/bills/${billId}/payment`,
          undefined,
          withIdempotencyKey(key),
        )
      ).data,
    onSuccess: (wallet, billId) => {
      queryClient.setQueryData(queryKeys.wallet, wallet);
      queryClient.setQueryData<Bill[]>(queryKeys.bills, (bills) =>
        bills?.filter(({ id }) => id !== billId),
      );
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bills });
      void queryClient.invalidateQueries({ queryKey: queryKeys.wallet });
    },
  });
}

export const useWalletCards = () =>
  useQuery({
    queryKey: queryKeys.walletCards,
    queryFn: async ({ signal }) =>
      (await apiClient.get<WalletCard[]>('/wallet/cards', { signal })).data,
  });

export function useFreezeCard() {
  const queryClient = useQueryClient();
  return useExclusiveMutation({
    mutationKey: ['freeze-card'],
    mutationFn: async ({ id, isFrozen }: Pick<WalletCard, 'id' | 'isFrozen'>, key: string) =>
      (
        await apiClient.put<WalletCard[]>(
          `/wallet/cards/${id}`,
          { isFrozen },
          withIdempotencyKey(key),
        )
      ).data,
    onSuccess: (cards) => {
      queryClient.setQueryData(queryKeys.walletCards, cards);
    },
  });
}
