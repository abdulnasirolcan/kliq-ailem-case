import type { ChildrenData } from '@/features/children';
import type { OnboardingData } from '@/features/onboarding';
import type { PermissionsData } from '@/features/permissions';
import type { TransactionsData } from '@/features/transactions';
import type { Wallet } from '@/features/wallet';

import childrenJson from '../../mock-data/children.json';
import onboardingJson from '../../mock-data/onboarding.json';
import permissionsJson from '../../mock-data/permissions.json';
import transactionsJson from '../../mock-data/transactions.json';
import walletJson from './data/wallet.json';

interface MockDb {
  onboarding: OnboardingData;
  children: ChildrenData;
  transactions: TransactionsData;
  permissions: PermissionsData;
  wallet: Omit<Wallet, 'fullName'>;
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
      cancelledCardIds: [],
    }),
  ) as MockDb;

export const seed = createDb();

export let db = createDb();

export const resetDb = () => {
  db = createDb();
};
