import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/shared/api';

import type { OnboardingData } from '../model/types';

export const useOnboardingSlides = () =>
  useQuery({
    queryKey: ['onboarding'],
    queryFn: async ({ signal }) => {
      const { data } = await apiClient.get<OnboardingData>('/onboarding', { signal });
      return [...data.slides].sort((a, b) => a.step - b.step);
    },
    staleTime: Infinity,
  });
