export const queryKeys = {
  wallet: ['wallet'] as const,
  children: ['children'] as const,
  transactions: (childId: string) => ['transactions', childId] as const,
  receipt: (transactionId: string) => ['receipt', transactionId] as const,
  permissions: (childId: string) => ['permissions', childId] as const,
};
