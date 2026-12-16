import type { Transaction, TransactionType } from '@/features/transactions';
import type { Wallet } from '@/features/wallet';
import { formatCurrency, formatShortDateTime, toOffsetIso } from '@/shared/lib';

import { db } from '../db';
import { HttpError } from '../HttpError';
import { addTransaction } from './transactions';

export const getWallet = (): Wallet => ({
  ...db.wallet,
  fullName: db.children.parentInfo.fullName,
});

const createTransfer = (title: string, type: TransactionType, amount: number): Transaction => {
  const now = new Date();
  const isIncome = type === 'INCOME';
  return {
    id: `trx_${now.getTime()}`,
    title,
    category: 'Harçlık / Para Transferi',
    categoryIcon: isIncome ? 'arrow-down-left' : 'arrow-up-right',
    type,
    status: 'COMPLETED',
    amount: isIncome ? amount : -amount,
    formattedAmount: `${isIncome ? '+' : '-'}${formatCurrency(amount)}`,
    currency: 'TRY',
    date: toOffsetIso(now),
    formattedDate: formatShortDateTime(now),
    channel: 'INTERNAL_TRANSFER',
    requiresParentAction: false,
  };
};

export const sendAllowance = (childId: string, amount: number): Wallet => {
  const { wallet, children } = db;
  const child = children.registeredChildren.find(({ id }) => id === childId);
  const account = child?.account;

  if (!child || !account || child.status !== 'ACTIVE') {
    throw new HttpError(409, 'ACCOUNT_NOT_READY', 'Çocuğun hesabı henüz kullanıma açık değil.');
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new HttpError(422, 'INVALID_AMOUNT', 'Geçerli bir tutar girin.');
  }
  if (amount > wallet.balance) {
    throw new HttpError(422, 'INSUFFICIENT_BALANCE', 'Bakiyeniz bu tutar için yeterli değil.');
  }

  wallet.balance -= amount;
  wallet.formattedBalance = formatCurrency(wallet.balance);
  wallet.transactions = [createTransfer(child.fullName, 'EXPENSE', amount), ...wallet.transactions];

  account.balance += amount;
  account.availableBalance += amount;
  account.formattedBalance = formatCurrency(account.balance);
  addTransaction(
    childId,
    createTransfer(`${children.parentInfo.fullName} - Harçlık`, 'INCOME', amount),
  );
  return getWallet();
};
