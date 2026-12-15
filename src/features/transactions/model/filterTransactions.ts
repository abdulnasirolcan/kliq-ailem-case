import type { Transaction, TransactionFilterKey } from './types';

export function filterTransactions(
  items: Transaction[],
  filter: TransactionFilterKey,
): Transaction[] {
  switch (filter) {
    case 'ALL':
      return items;
    case 'PENDING_APPROVAL':
      return items.filter(({ status }) => status === 'PENDING_APPROVAL');
    default:
      return items.filter(({ type }) => type === filter);
  }
}

export const getPendingIds = (items: Transaction[]): string[] =>
  items.filter(({ requiresParentAction }) => requiresParentAction).map(({ id }) => id);
