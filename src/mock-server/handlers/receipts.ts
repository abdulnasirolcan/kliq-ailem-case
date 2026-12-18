import type { Receipt, ReceiptParty, Transaction } from '@/features/transactions';
import { formatCurrency } from '@/shared/lib';

import { db } from '../db';
import { HttpError } from '../HttpError';
import { getTransactions } from './transactions';

const createReceipt = (
  transaction: Transaction,
  owner: ReceiptParty,
  counterparty: ReceiptParty,
): Receipt => {
  if (transaction.status !== 'COMPLETED') {
    throw new HttpError(409, 'RECEIPT_NOT_READY', 'Dekont yalnızca tamamlanan işlemler içindir.');
  }
  const isIncome = transaction.type === 'INCOME';
  const amount = formatCurrency(Math.abs(transaction.amount), transaction.currency);
  return {
    receiptNo: `DKT-${transaction.id.replace(/\D/g, '')}`,
    transactionId: transaction.id,
    sender: isIncome ? counterparty : owner,
    receiver: isIncome ? owner : counterparty,
    type: transaction.type,
    category: transaction.category,
    formattedDate: transaction.formattedDate,
    channel: transaction.channel,
    formattedAmount: amount,
    formattedFee: formatCurrency(0, transaction.currency),
    formattedTotal: amount,
  };
};

const getParent = (): ReceiptParty => ({
  name: db.children.parentInfo.fullName,
  iban: db.wallet.iban,
});

const findChild = (childId: string | undefined) =>
  db.children.registeredChildren.find(({ id }) => id === childId);

const notFound = () => new HttpError(404, 'TRANSACTION_NOT_FOUND', 'İşlem bulunamadı.');

export const getReceipt = (childId: string, transactionId: string): Receipt => {
  const child = findChild(childId);
  const transaction = getTransactions(childId).items.find(({ id }) => id === transactionId);
  if (!child || !transaction) throw notFound();

  const parent = getParent();
  const isFromParent = transaction.type === 'INCOME' && transaction.title.startsWith(parent.name);
  return createReceipt(
    transaction,
    { name: child.fullName, iban: child.account?.iban ?? null },
    isFromParent ? parent : { name: transaction.title, iban: null },
  );
};

export const getWalletReceipt = (transactionId: string): Receipt => {
  const transaction = db.wallet.transactions.find(({ id }) => id === transactionId);
  if (!transaction) throw notFound();

  return createReceipt(transaction, getParent(), {
    name: transaction.title,
    iban:
      transaction.counterpartyIban ??
      findChild(transaction.recipientChildId)?.account?.iban ??
      null,
  });
};
