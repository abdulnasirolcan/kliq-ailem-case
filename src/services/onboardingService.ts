import type { OnboardingSlide } from '@/types';

import { mockRequest } from './mockClient';
import { db } from './mockDb';

export const getOnboardingSlides = (): Promise<OnboardingSlide[]> =>
  mockRequest(() => [...db.onboarding.slides].sort((a, b) => a.step - b.step));
