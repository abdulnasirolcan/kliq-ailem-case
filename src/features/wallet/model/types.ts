import type { Transaction } from '@/features/transactions';

export interface Wallet {
  kliqId: string;
  iban: string;
  fullName: string;
  balance: number;
  formattedBalance: string;
  currency: string;
  transactions: Transaction[];
}

export interface BankAccount {
  id: string;
  bankName: string;
  maskedIban: string;
}

export interface TopUpOptions {
  accounts: BankAccount[];
  maxAmount: number;
}

export interface TopUp {
  bankAccountId: string;
  amount: number;
}

export interface Contact {
  id: string;
  fullName: string;
}

export interface MoneyRequest {
  id: string;
  contactName: string;
  amount: number;
  note: string;
  createdAt: string;
}

export interface MoneyRequests {
  contacts: Contact[];
  requests: MoneyRequest[];
  maxAmount: number;
}

export interface NewMoneyRequest {
  contactId: string;
  amount: number;
  note: string;
}

export interface Bill {
  id: string;
  provider: string;
  category: string;
  subscriberNo: string;
  amount: number;
  dueDate: string;
}

export interface WalletCard {
  id: string;
  name: string;
  kind: 'PHYSICAL' | 'VIRTUAL';
  maskedNumber: string;
  expiry: string;
  dailyLimit: number;
  isFrozen: boolean;
}

export type TransferRecipient =
  { kind: 'IBAN'; iban: string } | { kind: 'IDENTITY_NUMBER'; identityNumber: string };

export interface NewTransfer {
  recipient: TransferRecipient;
  recipientName: string;
  amount: number;
  description: string;
}

export interface TransferOptions {
  maxAmount: number;
}
