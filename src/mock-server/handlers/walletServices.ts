import type {
  MoneyRequests,
  NewMoneyRequest,
  NewTransfer,
  TopUp,
  TopUpOptions,
  TransferOptions,
  Wallet,
  WalletCard,
} from '@/features/wallet';
import { isValidIdentityNumber, isValidTurkishIban, toTitleCase } from '@/shared/lib';

import { db } from '../db';
import { HttpError } from '../HttpError';
import { isMoneyAmount } from '../roundToCents';
import { getWallet, moveBalance } from './wallet';

const assertAmount = (amount: number, maxAmount: number) => {
  if (!isMoneyAmount(amount) || amount > maxAmount) {
    throw new HttpError(422, 'INVALID_AMOUNT', 'Tutar izin verilen aralıkta değil.');
  }
};

export const getTopUpOptions = (): TopUpOptions => ({
  accounts: db.walletServices.bankAccounts,
  maxAmount: db.walletServices.maxTopUpAmount,
});

export const topUp = ({ bankAccountId, amount }: TopUp): Wallet => {
  const { bankAccounts, maxTopUpAmount } = db.walletServices;
  const account = bankAccounts.find(({ id }) => id === bankAccountId);
  if (!account) throw new HttpError(404, 'ACCOUNT_NOT_FOUND', 'Banka hesabı bulunamadı.');
  assertAmount(amount, maxTopUpAmount);

  moveBalance(account.bankName, 'INCOME', amount, {
    category: 'Bankadan para yükleme',
    channel: 'FAST_TRANSFER',
  });
  return getWallet();
};

export const getTransferOptions = (): TransferOptions => ({
  maxAmount: db.walletServices.maxTransferAmount,
});

const RECIPIENT_NAME = /^\S{2,}(?:\s+\S{2,})+$/;

const MAX_DESCRIPTION_LENGTH = 50;

export const sendTransfer = ({
  recipient,
  recipientName,
  amount,
  description,
}: NewTransfer): Wallet => {
  if (recipient.kind === 'IBAN' && recipient.iban === db.wallet.iban) {
    throw new HttpError(422, 'SAME_ACCOUNT', 'Kendi hesabınıza FAST ile gönderim yapamazsınız.');
  }
  if (recipient.kind === 'IBAN' && !isValidTurkishIban(recipient.iban)) {
    throw new HttpError(422, 'INVALID_IBAN', 'IBAN doğrulanamadı. Lütfen kontrol edin.');
  }
  if (recipient.kind === 'IDENTITY_NUMBER' && !isValidIdentityNumber(recipient.identityNumber)) {
    throw new HttpError(422, 'INVALID_IDENTITY_NUMBER', 'TCKN doğrulanamadı.');
  }
  if (!RECIPIENT_NAME.test(recipientName.trim())) {
    throw new HttpError(422, 'INVALID_RECIPIENT', 'Alıcının adını ve soyadını girin.');
  }
  assertAmount(amount, db.walletServices.maxTransferAmount);

  moveBalance(toTitleCase(recipientName.trim()), 'EXPENSE', amount, {
    category: 'Giden para',
    channel: 'FAST_TRANSFER',
    counterpartyIban: recipient.kind === 'IBAN' ? recipient.iban : undefined,
    description: description.trim().slice(0, MAX_DESCRIPTION_LENGTH) || undefined,
  });
  return getWallet();
};

export const getMoneyRequests = (): MoneyRequests => ({
  contacts: db.walletServices.contacts,
  requests: db.walletServices.moneyRequests,
  maxAmount: db.walletServices.maxRequestAmount,
});

export const createMoneyRequest = ({ contactId, amount, note }: NewMoneyRequest): MoneyRequests => {
  const { walletServices } = db;
  const contact = walletServices.contacts.find(({ id }) => id === contactId);
  if (!contact) throw new HttpError(404, 'CONTACT_NOT_FOUND', 'Kişi bulunamadı.');
  assertAmount(amount, walletServices.maxRequestAmount);

  const now = new Date();
  walletServices.moneyRequests = [
    {
      id: `req_${now.getTime()}`,
      contactName: contact.fullName,
      amount,
      note,
      createdAt: now.toISOString(),
    },
    ...walletServices.moneyRequests,
  ];
  return getMoneyRequests();
};

export const cancelMoneyRequest = (requestId: string): MoneyRequests => {
  const { walletServices } = db;
  const remaining = walletServices.moneyRequests.filter(({ id }) => id !== requestId);
  if (remaining.length === walletServices.moneyRequests.length) {
    throw new HttpError(404, 'REQUEST_NOT_FOUND', 'Para isteği bulunamadı.');
  }
  walletServices.moneyRequests = remaining;
  return getMoneyRequests();
};

export const payBill = (billId: string): Wallet => {
  const { walletServices } = db;
  const bill = walletServices.bills.find(({ id }) => id === billId);
  if (!bill) throw new HttpError(409, 'BILL_ALREADY_PAID', 'Bu fatura daha önce ödenmiş.');

  moveBalance(bill.provider, 'EXPENSE', bill.amount, {
    category: bill.category,
    channel: 'MOBILE_APP',
  });
  walletServices.bills = walletServices.bills.filter(({ id }) => id !== billId);
  return getWallet();
};

export const setCardFrozen = (cardId: string, isFrozen: boolean): WalletCard[] => {
  const card = db.walletServices.cards.find(({ id }) => id === cardId);
  if (!card) throw new HttpError(404, 'CARD_NOT_FOUND', 'Kart bulunamadı.');
  card.isFrozen = isFrozen;
  return db.walletServices.cards;
};
