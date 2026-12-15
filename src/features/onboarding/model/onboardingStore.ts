import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface OnboardingState {
  hasSeen: boolean;
  markSeen: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist((set) => ({ hasSeen: false, markSeen: () => set({ hasSeen: true }) }), {
    name: 'onboarding',
    storage: createJSONStorage(() => AsyncStorage),
  }),
);
