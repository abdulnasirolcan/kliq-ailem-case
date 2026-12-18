import { getDateLocale } from '@/shared/i18n';

const formatter = new Intl.DateTimeFormat(getDateLocale(), {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDateTime = (isoDate: string): string => formatter.format(new Date(isoDate));

const shortFormatter = new Intl.DateTimeFormat(getDateLocale(), {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});
const timeFormatter = new Intl.DateTimeFormat(getDateLocale(), {
  hour: '2-digit',
  minute: '2-digit',
});

export const formatShortDateTime = (date: Date): string =>
  `${shortFormatter.format(date)}, ${timeFormatter.format(date)}`;
