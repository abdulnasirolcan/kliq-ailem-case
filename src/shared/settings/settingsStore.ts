import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { changeLanguage, getDeviceLanguage, type Language } from '@/shared/i18n';

export type ThemePreference = 'system' | 'light' | 'dark';
export type LanguagePreference = 'system' | Language;

interface SettingsState {
  theme: ThemePreference;
  language: LanguagePreference;
  isSheetOpen: boolean;
  setTheme: (theme: ThemePreference) => void;
  setLanguage: (language: LanguagePreference) => void;
  openSheet: () => void;
  closeSheet: () => void;
}

const applyTheme = (theme: ThemePreference) =>
  Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme);

const applyLanguage = (language: LanguagePreference) =>
  changeLanguage(language === 'system' ? getDeviceLanguage() : language);

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      language: 'system',
      isSheetOpen: false,
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      setLanguage: (language) => {
        void applyLanguage(language);
        set({ language });
      },
      openSheet: () => set({ isSheetOpen: true }),
      closeSheet: () => set({ isSheetOpen: false }),
    }),
    {
      name: 'app-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ theme, language }) => ({ theme, language }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (state.theme !== 'system') applyTheme(state.theme);
        if (state.language !== 'system') void applyLanguage(state.language);
      },
    },
  ),
);

const subscribeToHydration = (listener: () => void) =>
  useSettings.persist.onFinishHydration(listener);

export const useSettingsHydrated = (): boolean =>
  useSyncExternalStore(subscribeToHydration, () => useSettings.persist.hasHydrated());
