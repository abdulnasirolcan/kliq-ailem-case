export const queryKeys = {
  wallet: ['wallet'] as const,
  topUpOptions: ['top-up-options'] as const,
  moneyRequests: ['money-requests'] as const,
  bills: ['bills'] as const,
  walletCards: ['wallet-cards'] as const,
  children: ['children'] as const,
  transactions: (childId: string) => ['transactions', childId] as const,
  receipt: (transactionId: string) => ['receipt', transactionId] as const,
  permissions: (childId: string) => ['permissions', childId] as const,
};
