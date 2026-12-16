import type { Receipt } from '@/features/transactions';
import { formatCurrency } from '@/shared/lib';

import { db } from '../db';
import { HttpError } from '../HttpError';
import { getTransactions } from './transactions';

export const getReceipt = (childId: string, transactionId: string): Receipt => {
  const child = db.children.registeredChildren.find(({ id }) => id === childId);
  const transaction = getTransactions(childId).items.find(({ id }) => id === transactionId);
  if (!child || !transaction) {
    throw new HttpError(404, 'TRANSACTION_NOT_FOUND', 'İşlem bulunamadı.');
  }
  if (transaction.status !== 'COMPLETED') {
    throw new HttpError(409, 'RECEIPT_NOT_READY', 'Dekont yalnızca tamamlanan işlemler içindir.');
  }

  const { fullName } = db.children.parentInfo;
  const isIncome = transaction.type === 'INCOME';
  const isFromParent = isIncome && transaction.title.startsWith(fullName);
  const childParty = { name: child.fullName, iban: child.account?.iban ?? null };
  const counterparty = {
    name: isFromParent ? fullName : transaction.title,
    iban: isFromParent ? db.wallet.iban : null,
  };
  const amount = formatCurrency(Math.abs(transaction.amount));

  return {
    receiptNo: `DKT-${transactionId.replace(/\D/g, '')}`,
    transactionId,
    sender: isIncome ? counterparty : childParty,
    receiver: isIncome ? childParty : counterparty,
    type: transaction.type,
    category: transaction.category,
    formattedDate: transaction.formattedDate,
    channel: transaction.channel,
    formattedAmount: amount,
    formattedFee: formatCurrency(0),
    formattedTotal: amount,
  };
};
