import type {
  ApprovalDecision,
  ChildTransactions,
  Transaction,
  TransactionSummary,
} from '@/features/transactions';

import { formatCurrency, formatPeriod } from '@/shared/lib';

import { db } from '../db';
import { HttpError } from '../HttpError';
import { roundToCents } from '../roundToCents';

const findAccount = (childId: string) =>
  db.children.registeredChildren.find(({ id }) => id === childId)?.account;

const readTransactions = (childId: string): ChildTransactions => {
  const { transactionsByChild } = db.transactions;
  const existing = transactionsByChild[childId];
  if (existing) return existing;

  const template = Object.values(transactionsByChild).find(({ emptyState }) => emptyState);
  if (!template) {
    throw new HttpError(404, 'TRANSACTIONS_NOT_FOUND', 'Hesap hareketleri bulunamadı.');
  }
  return { ...template, childId };
};

export const getTransactions = (childId: string): ChildTransactions => {
  const data = readTransactions(childId);
  const currency = findAccount(childId)?.currency ?? 'TRY';
  return { ...data, summary: { ...data.summary, currency } };
};

const sumAmounts = (items: Transaction[]) =>
  items.reduce((total, { amount }) => total + Math.abs(amount), 0);

const summarize = (items: Transaction[]): TransactionSummary => {
  const completed = items.filter(({ status }) => status === 'COMPLETED');
  const pending = items.filter(({ status }) => status === 'PENDING_APPROVAL');
  return {
    totalIncome: sumAmounts(completed.filter(({ type }) => type === 'INCOME')),
    totalExpense: sumAmounts(completed.filter(({ type }) => type === 'EXPENSE')),
    pendingApprovalCount: pending.length,
    pendingApprovalTotal: sumAmounts(pending),
    periodLabel: formatPeriod(items.map(({ date }) => date)),
  };
};

export const addTransaction = (childId: string, transaction: Transaction) => {
  const current = getTransactions(childId);
  const items = [transaction, ...current.items];
  db.transactions.transactionsByChild[childId] = {
    ...current,
    items,
    summary: summarize(items),
  };
};

const settleAccount = (childId: string, approvedTotal: number, pendingTotal: number) => {
  const account = findAccount(childId);
  if (!account) return;
  if (approvedTotal > account.balance) {
    throw new HttpError(
      422,
      'INSUFFICIENT_BALANCE',
      `Hesaptaki ${formatCurrency(account.balance, account.currency)} bakiye bu onay için yeterli değil.`,
    );
  }
  account.balance = roundToCents(account.balance - approvedTotal);
  account.blockedAmount = Math.min(account.blockedAmount, pendingTotal);
  account.availableBalance = roundToCents(account.balance - account.blockedAmount);
  account.formattedBalance = formatCurrency(account.balance, account.currency);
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
  const summary = summarize(items);
  const approvedTotal =
    decision === 'APPROVE'
      ? sumAmounts(current.items.filter(({ id }) => transactionIds.includes(id)))
      : 0;
  settleAccount(childId, approvedTotal, summary.pendingApprovalTotal);

  const updated = { ...current, items, summary };
  db.transactions.transactionsByChild[childId] = updated;
  return updated;
};
