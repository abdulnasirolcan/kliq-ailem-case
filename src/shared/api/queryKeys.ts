export const queryKeys = {
  children: ['children'] as const,
  transactions: (childId: string) => ['transactions', childId] as const,
  permissions: (childId: string) => ['permissions', childId] as const,
};
