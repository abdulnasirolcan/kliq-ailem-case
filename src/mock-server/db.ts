import type { ChildrenData } from '@/features/children';
import type { OnboardingData } from '@/features/onboarding';
import type { PermissionsData } from '@/features/permissions';
import type { TransactionsData } from '@/features/transactions';

import childrenJson from '../../mock-data/children.json';
import onboardingJson from '../../mock-data/onboarding.json';
import permissionsJson from '../../mock-data/permissions.json';
import transactionsJson from '../../mock-data/transactions.json';

interface MockDb {
  onboarding: OnboardingData;
  children: ChildrenData;
  transactions: TransactionsData;
  permissions: PermissionsData;
}

const createDb = (): MockDb =>
  JSON.parse(
    JSON.stringify({
      onboarding: onboardingJson,
      children: childrenJson,
      transactions: transactionsJson,
      permissions: permissionsJson,
    }),
  ) as MockDb;

export const seed = createDb();

export let db = createDb();

export const resetDb = () => {
  db = createDb();
};
