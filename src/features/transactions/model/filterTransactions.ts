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

export const filterTransactions = (
  items: Transaction[],
  filter: TransactionFilterKey,
  range: DateRange = ALL_DATES,
): Transaction[] => items.filter((item) => matchesType(item, filter) && matchesRange(item, range));

export const getPendingIds = (items: Transaction[]): string[] =>
  items.filter(({ requiresParentAction }) => requiresParentAction).map(({ id }) => id);
