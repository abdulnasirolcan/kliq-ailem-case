import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

import { changeLanguage, getDateLocale, t } from '..';
import en from '../locales/en.json';

const SRC = join(__dirname, '../../..');
const PLURAL_SUFFIX = /_(one|other)$/;

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sourceFiles(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });

const usedKeys = new Set(
  sourceFiles(SRC).flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)].map(([, key = '']) =>
      key.replace(/\\'/g, "'").replace(/\\n/g, '\n'),
    ),
  ),
);

const translations: Record<string, string> = en;
const translatedKeys = new Set(
  Object.keys(translations).map((key) => key.replace(PLURAL_SUFFIX, '')),
);
const placeholders = (text: string) =>
  [...text.matchAll(/{{(\w+)}}/g)].map(([, name]) => name).sort();

afterEach(() => changeLanguage('tr'));

it('arayüzde kullanılan her metnin İngilizce karşılığı var', () => {
  expect([...usedKeys].filter((key) => !translatedKeys.has(key))).toEqual([]);
});

it('kullanılmayan çeviri bırakılmaz', () => {
  expect([...translatedKeys].filter((key) => !usedKeys.has(key))).toEqual([]);
});

it('çeviriler kaynak metindeki değişkenlerin hepsini taşır', () => {
  const mismatched = Object.entries(translations).filter(
    ([key, value]) =>
      placeholders(key.replace(PLURAL_SUFFIX, '')).join() !== placeholders(value).join(),
  );
  expect(mismatched).toEqual([]);
});

it('Türkçe kaynak metni döner, İngilizcede çoğul kuralını uygular', async () => {
  expect(t('{{count}} işlem onay bekliyor', { count: 2 })).toBe('2 işlem onay bekliyor');
  expect(getDateLocale()).toBe('tr-TR');

  await changeLanguage('en');

  expect(t('{{count}} işlem onay bekliyor', { count: 1 })).toBe('1 transaction awaiting approval');
  expect(t('{{count}} işlem onay bekliyor', { count: 3 })).toBe('3 transactions awaiting approval');
  expect(t('Toplam Bakiye')).toBe('Total Balance');
  expect(getDateLocale()).toBe('en-GB');
});
