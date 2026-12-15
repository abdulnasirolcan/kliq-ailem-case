import { useQuery } from '@tanstack/react-query';

import { getChildren } from '@/services/childrenService';
import { getOnboardingSlides } from '@/services/onboardingService';
import { getPermissions } from '@/services/permissionsService';
import { getTransactions } from '@/services/transactionsService';

export const queryKeys = {
  onboarding: ['onboarding'],
  children: ['children'],
  transactions: (childId: string) => ['transactions', childId],
  permissions: (childId: string) => ['permissions', childId],
} as const;

export const useOnboardingSlides = () =>
  useQuery({ queryKey: queryKeys.onboarding, queryFn: getOnboardingSlides });

export const useChildren = () =>
  useQuery({ queryKey: queryKeys.children, queryFn: getChildren });

export const useTransactions = (childId: string) =>
  useQuery({
    queryKey: queryKeys.transactions(childId),
    queryFn: () => getTransactions(childId),
  });

export const usePermissions = (childId: string) =>
  useQuery({
    queryKey: queryKeys.permissions(childId),
    queryFn: () => getPermissions(childId),
  });
