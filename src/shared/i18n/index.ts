import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { useSyncExternalStore } from 'react';

import en from './locales/en.json';

export type Language = 'tr' | 'en';

export const getDeviceLanguage = (): Language => {
  try {
    return getLocales()[0]?.languageCode === 'en' ? 'en' : 'tr';
  } catch {
    return 'tr';
  }
};

const i18n = createInstance();

void i18n.init({
  lng: getDeviceLanguage(),
  fallbackLng: 'tr',
  supportedLngs: ['tr', 'en'],
  resources: { en: { translation: en } },
  keySeparator: false,
  nsSeparator: false,
  returnEmptyString: false,
  interpolation: { escapeValue: false },
  initAsync: false,
});

export const t = (key: string, options?: Record<string, unknown>): string =>
  i18n.t(key, { ...options, defaultValue: key });

export const getLanguage = (): Language => (i18n.language === 'en' ? 'en' : 'tr');

export const changeLanguage = (language: Language) => i18n.changeLanguage(language);

const subscribeToLanguage = (listener: () => void) => {
  i18n.on('languageChanged', listener);
  return () => i18n.off('languageChanged', listener);
};

export const useLanguage = (): Language => useSyncExternalStore(subscribeToLanguage, getLanguage);

export const getDateLocale = (): string => (getLanguage() === 'en' ? 'en-GB' : 'tr-TR');
