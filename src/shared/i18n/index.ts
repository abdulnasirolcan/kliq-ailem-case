import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';

import en from './locales/en.json';

export type Language = 'tr' | 'en';

const detectLanguage = (): Language => {
  try {
    return getLocales()[0]?.languageCode === 'en' ? 'en' : 'tr';
  } catch {
    return 'tr';
  }
};

const i18n = createInstance();

void i18n.init({
  lng: detectLanguage(),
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

export const getDateLocale = (): string => (getLanguage() === 'en' ? 'en-GB' : 'tr-TR');
