import type { Transaction } from '@/features/transactions';

export interface Wallet {
  kliqId: string;
  iban: string;
  fullName: string;
  balance: number;
  formattedBalance: string;
  transactions: Transaction[];
}
