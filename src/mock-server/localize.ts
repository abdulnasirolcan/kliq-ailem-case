import en from './locales/en.json';

type Dictionary = Record<string, string>;

const PLACEHOLDER = /\{\{(\w+)\}\}/g;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const MONTHS: [string, string][] = [
  ['Ocak', 'January'],
  ['Şubat', 'February'],
  ['Mart', 'March'],
  ['Nisan', 'April'],
  ['Mayıs', 'May'],
  ['Haziran', 'June'],
  ['Temmuz', 'July'],
  ['Ağustos', 'August'],
  ['Eylül', 'September'],
  ['Ekim', 'October'],
  ['Kasım', 'November'],
  ['Aralık', 'December'],
  ['Oca', 'Jan'],
  ['Şub', 'Feb'],
  ['Nis', 'Apr'],
  ['Haz', 'Jun'],
  ['Tem', 'Jul'],
  ['Ağu', 'Aug'],
  ['Eyl', 'Sep'],
  ['Eki', 'Oct'],
  ['Kas', 'Nov'],
  ['Ara', 'Dec'],
];
const MONTH_NAMES = new Map(MONTHS);
const DATE_PATTERN = new RegExp(`(^|\\s)(${MONTHS.map(([tr]) => tr).join('|')})( \\d{4})`, 'g');

const compileTemplates = (dictionary: Dictionary) =>
  Object.entries(dictionary)
    .filter(([source]) => source.includes('{{'))
    .map(([source, target]) => {
      const names: string[] = [];
      const pattern = escapeRegExp(source).replace(/\\\{\\\{(\w+)\\\}\\\}/g, (_, name: string) => {
        names.push(name);
        return '(.+?)';
      });
      return { pattern: new RegExp(`^${pattern}$`), names, target };
    });

const translators = {
  en: { dictionary: en as Dictionary, templates: compileTemplates(en) },
};

export type ServerLanguage = 'tr' | keyof typeof translators;

export const readLanguage = (header: unknown): ServerLanguage =>
  typeof header === 'string' && header.toLowerCase().startsWith('en') ? 'en' : 'tr';

const translate = (text: string, language: ServerLanguage): string => {
  if (language === 'tr') return text;
  const { dictionary, templates } = translators[language];
  const exact = dictionary[text];
  if (exact !== undefined) return exact;
  for (const { pattern, names, target } of templates) {
    const match = pattern.exec(text);
    if (match) {
      return target.replace(PLACEHOLDER, (_, name: string) => match[names.indexOf(name) + 1] ?? '');
    }
  }
  return text.replace(
    DATE_PATTERN,
    (_, before: string, month: string, year: string) =>
      `${before}${MONTH_NAMES.get(month) ?? month}${year}`,
  );
};

export function localize<T>(value: T, language: ServerLanguage): T {
  if (language === 'tr') return value;
  if (typeof value === 'string') return translate(value, language) as T;
  if (Array.isArray(value)) return value.map((item: unknown) => localize(item, language)) as T;
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, localize(item, language)]),
    ) as T;
  }
  return value;
}
