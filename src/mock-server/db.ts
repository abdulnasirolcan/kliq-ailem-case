import type { ChildrenData } from '@/features/children';
import type { OnboardingData } from '@/features/onboarding';
import type { PermissionsData } from '@/features/permissions';
import type { TransactionsData } from '@/features/transactions';
import type {
  BankAccount,
  Bill,
  Contact,
  MoneyRequest,
  Wallet,
  WalletCard,
} from '@/features/wallet';

import childrenJson from '../../mock-data/children.json';
import onboardingJson from '../../mock-data/onboarding.json';
import permissionsJson from '../../mock-data/permissions.json';
import transactionsJson from '../../mock-data/transactions.json';
import walletJson from './data/wallet.json';
import walletServicesJson from './data/wallet-services.json';
import { markMockDataLoaded } from './dataReload';
import { idempotencyStore } from './idempotency';

interface WalletServices {
  maxTopUpAmount: number;
  maxTransferAmount: number;
  maxRequestAmount: number;
  bankAccounts: BankAccount[];
  contacts: Contact[];
  moneyRequests: MoneyRequest[];
  bills: Bill[];
  cards: WalletCard[];
}

interface MockDb {
  onboarding: OnboardingData;
  children: ChildrenData;
  transactions: TransactionsData;
  permissions: PermissionsData;
  wallet: Omit<Wallet, 'fullName'>;
  walletServices: WalletServices;
  cancelledCardIds: string[];
}

const createDb = (): MockDb =>
  JSON.parse(
    JSON.stringify({
      onboarding: onboardingJson,
      children: childrenJson,
      transactions: transactionsJson,
      permissions: permissionsJson,
      wallet: walletJson,
      walletServices: walletServicesJson,
      cancelledCardIds: [],
    }),
  ) as MockDb;

export const seed = createDb();

export let db = createDb();

if (__DEV__) markMockDataLoaded();

export const resetDb = () => {
  db = createDb();
  idempotencyStore.clear();
};
