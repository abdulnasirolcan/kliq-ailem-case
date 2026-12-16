import { normalizeText } from '@/shared/lib';

import type { Transaction, TransactionFilterKey } from './types';

export interface DateRange {
  from: string | null;
  to: string | null;
}

export const ALL_DATES: DateRange = { from: null, to: null };

const matchesType = ({ status, type }: Transaction, filter: TransactionFilterKey) => {
  if (filter === 'ALL') return true;
  return filter === 'PENDING_APPROVAL' ? status === filter : type === filter;
};

const matchesRange = ({ date }: Transaction, { from, to }: DateRange) => {
  const day = date.slice(0, 10);
  return (from === null || day >= from) && (to === null || day <= to);
};

const matchesSearch = (
  { title, category, formattedAmount, formattedDate }: Transaction,
  words: string[],
) => {
  if (words.length === 0) return true;
  const text = normalizeText([title, category, formattedAmount, formattedDate].join(' '));
  return words.every((word) => text.includes(word));
};

export const filterTransactions = (
  items: Transaction[],
  filter: TransactionFilterKey,
  range: DateRange = ALL_DATES,
  search = '',
): Transaction[] => {
  const words = normalizeText(search).split(/\s+/).filter(Boolean);
  return items.filter(
    (item) => matchesType(item, filter) && matchesRange(item, range) && matchesSearch(item, words),
  );
};

export const isRepeatable = ({ status, type }: Transaction): boolean =>
  status === 'COMPLETED' && type === 'INCOME';

export const getPendingIds = (items: Transaction[]): string[] =>
  items.filter(({ requiresParentAction }) => requiresParentAction).map(({ id }) => id);
