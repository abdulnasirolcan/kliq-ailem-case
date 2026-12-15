import childrenJson from '@/mock-data/children.json';
import onboardingJson from '@/mock-data/onboarding.json';
import permissionsJson from '@/mock-data/permissions.json';
import transactionsJson from '@/mock-data/transactions.json';
import type { ChildrenData, OnboardingData, PermissionsData, TransactionsData } from '@/types';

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

export let db = createDb();

export const resetDb = () => {
  db = createDb();
};
