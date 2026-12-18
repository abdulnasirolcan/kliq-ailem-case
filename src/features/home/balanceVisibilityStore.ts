import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface BalanceVisibilityState {
  isHidden: boolean;
  toggle: () => void;
}

export const useBalanceVisibility = create<BalanceVisibilityState>()(
  persist(
    (set) => ({
      isHidden: false,
      toggle: () => set((state) => ({ isHidden: !state.isHidden })),
    }),
    { name: 'balance-visibility', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
