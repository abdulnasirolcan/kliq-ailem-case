import type { Transaction, TransactionType } from '@/features/transactions';
import type { Wallet } from '@/features/wallet';
import { formatCurrency, formatShortDateTime, toOffsetIso } from '@/shared/lib';

import { db } from '../db';
import { HttpError } from '../HttpError';
import { isMoneyAmount, roundToCents } from '../roundToCents';
import { addTransaction } from './transactions';

export const getWallet = (): Wallet => ({
  ...db.wallet,
  fullName: db.children.parentInfo.fullName,
});

type TransferDetails = Pick<
  Transaction,
  'category' | 'channel' | 'recipientChildId' | 'counterpartyIban' | 'description'
>;

const ALLOWANCE: TransferDetails = {
  category: 'Harçlık / Para Transferi',
  channel: 'INTERNAL_TRANSFER',
};

const bankIcons: Record<string, string> = { 'Garanti BBVA': 'garanti-bbva' };

const createTransfer = (
  title: string,
  type: TransactionType,
  amount: number,
  currency: string,
  details: TransferDetails = ALLOWANCE,
): Transaction => {
  const now = new Date();
  const isIncome = type === 'INCOME';
  return {
    id: `trx_${now.getTime()}`,
    title,
    categoryIcon: bankIcons[title] ?? (isIncome ? 'arrow-down-left' : 'arrow-up-right'),
    type,
    status: 'COMPLETED',
    amount: isIncome ? amount : -amount,
    formattedAmount: `${isIncome ? '+' : '-'}${formatCurrency(amount, currency)}`,
    currency,
    date: toOffsetIso(now),
    formattedDate: formatShortDateTime(now),
    requiresParentAction: false,
    ...details,
  };
};

export const moveBalance = (
  title: string,
  type: TransactionType,
  amount: number,
  details?: TransferDetails,
) => {
  const { wallet } = db;
  if (type === 'EXPENSE' && amount > wallet.balance) {
    throw new HttpError(422, 'INSUFFICIENT_BALANCE', 'Bakiyeniz bu tutar için yeterli değil.');
  }
  wallet.balance = roundToCents(wallet.balance + (type === 'INCOME' ? amount : -amount));
  wallet.formattedBalance = formatCurrency(wallet.balance, wallet.currency);
  wallet.transactions = [
    createTransfer(title, type, amount, wallet.currency, details),
    ...wallet.transactions,
  ];
};

export const sendAllowance = (childId: string, amount: number): Wallet => {
  const { children } = db;
  const child = children.registeredChildren.find(({ id }) => id === childId);
  const account = child?.account;

  if (!child || !account || child.status !== 'ACTIVE') {
    throw new HttpError(409, 'ACCOUNT_NOT_READY', 'Çocuğun hesabı henüz kullanıma açık değil.');
  }
  if (!isMoneyAmount(amount)) {
    throw new HttpError(422, 'INVALID_AMOUNT', 'Geçerli bir tutar girin.');
  }
  if (account.currency !== db.wallet.currency) {
    throw new HttpError(
      422,
      'CURRENCY_MISMATCH',
      'Harçlık yalnızca aynı para birimindeki hesaba gönderilebilir.',
    );
  }

  moveBalance(child.fullName, 'EXPENSE', amount, { ...ALLOWANCE, recipientChildId: childId });

  account.balance = roundToCents(account.balance + amount);
  account.availableBalance = roundToCents(account.availableBalance + amount);
  account.formattedBalance = formatCurrency(account.balance, account.currency);
  addTransaction(
    childId,
    createTransfer(`${children.parentInfo.fullName} - Harçlık`, 'INCOME', amount, account.currency),
  );
  return getWallet();
};
