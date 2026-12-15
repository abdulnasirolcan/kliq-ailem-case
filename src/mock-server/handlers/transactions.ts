import type {
  ApprovalDecision,
  ChildTransactions,
  Transaction,
  TransactionSummary,
} from '@/features/transactions';

import { db } from '../db';
import { HttpError } from '../HttpError';

export const getTransactions = (childId: string): ChildTransactions => {
  const { transactionsByChild } = db.transactions;
  const existing = transactionsByChild[childId];
  if (existing) return existing;

  const template = Object.values(transactionsByChild).find(({ emptyState }) => emptyState);
  if (!template) {
    throw new HttpError(404, 'TRANSACTIONS_NOT_FOUND', 'Hesap hareketleri bulunamadı.');
  }
  return { ...template, childId };
};

const sumAmounts = (items: Transaction[]) =>
  items.reduce((total, { amount }) => total + Math.abs(amount), 0);

const summarize = (items: Transaction[], periodLabel: string): TransactionSummary => {
  const completed = items.filter(({ status }) => status === 'COMPLETED');
  const pending = items.filter(({ status }) => status === 'PENDING_APPROVAL');
  return {
    totalIncome: sumAmounts(completed.filter(({ type }) => type === 'INCOME')),
    totalExpense: sumAmounts(completed.filter(({ type }) => type === 'EXPENSE')),
    pendingApprovalCount: pending.length,
    pendingApprovalTotal: sumAmounts(pending),
    periodLabel,
  };
};

export const decideTransactions = (
  childId: string,
  transactionIds: string[],
  decision: ApprovalDecision,
): ChildTransactions => {
  const current = getTransactions(childId);
  const isPending = (id: string) =>
    current.items.some((item) => item.id === id && item.status === 'PENDING_APPROVAL');
  if (!transactionIds.every(isPending)) {
    throw new HttpError(409, 'ALREADY_DECIDED', 'Bu işlem daha önce sonuçlandırılmış.');
  }

  const items = current.items.map((item) =>
    transactionIds.includes(item.id)
      ? {
          ...item,
          status: decision === 'APPROVE' ? ('COMPLETED' as const) : ('REJECTED' as const),
          requiresParentAction: false,
        }
      : item,
  );
  const updated = { ...current, items, summary: summarize(items, current.summary.periodLabel) };
  db.transactions.transactionsByChild[childId] = updated;
  return updated;
};
