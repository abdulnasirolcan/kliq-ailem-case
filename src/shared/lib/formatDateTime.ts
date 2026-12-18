import { getDateLocale } from '@/shared/i18n';

const createFormatterCache = (options: Intl.DateTimeFormatOptions) => {
  const cache = new Map<string, Intl.DateTimeFormat>();
  return () => {
    const locale = getDateLocale();
    let formatter = cache.get(locale);
    if (!formatter) {
      formatter = new Intl.DateTimeFormat(locale, options);
      cache.set(locale, formatter);
    }
    return formatter;
  };
};

const getFormatter = createFormatterCache({
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const getShortFormatter = createFormatterCache({ day: '2-digit', month: 'short', year: 'numeric' });
const getTimeFormatter = createFormatterCache({ hour: '2-digit', minute: '2-digit' });
export const getMonthFormatter = createFormatterCache({ month: 'long' });

export const formatDateTime = (isoDate: string): string => getFormatter().format(new Date(isoDate));

export const formatShortDateTime = (date: Date): string =>
  `${getShortFormatter().format(date)}, ${getTimeFormatter().format(date)}`;
