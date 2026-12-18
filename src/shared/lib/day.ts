import { getDateLocale } from '@/shared/i18n';

const pad = (value: number) => String(value).padStart(2, '0');

export const toDayKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseDay = (day: string): Date => {
  const [year = 0, month = 1, dayOfMonth = 1] = day.split('-').map(Number);
  return new Date(year, month - 1, dayOfMonth);
};

export const formatDay = (day: string): string => day.split('-').reverse().join('.');

export const toOffsetIso = (date: Date): string => {
  const offset = -date.getTimezoneOffset();
  const local = new Date(date.getTime() + offset * 60_000).toISOString().slice(0, 19);
  const hours = pad(Math.floor(Math.abs(offset) / 60));
  return `${local}${offset < 0 ? '-' : '+'}${hours}:${pad(Math.abs(offset) % 60)}`;
};

const monthFormatter = new Intl.DateTimeFormat(getDateLocale(), { month: 'long' });

export function formatPeriod(days: string[]): string {
  const sorted = [...days].sort();
  const first = parseDay((sorted[0] ?? '').slice(0, 10));
  const last = parseDay((sorted[sorted.length - 1] ?? '').slice(0, 10));
  const [start, end] = [first, last].map((date) => monthFormatter.format(date));
  if (first.getFullYear() !== last.getFullYear()) {
    return `${start} ${first.getFullYear()} – ${end} ${last.getFullYear()}`;
  }
  return start === end
    ? `${start} ${first.getFullYear()}`
    : `${start} – ${end} ${last.getFullYear()}`;
}
