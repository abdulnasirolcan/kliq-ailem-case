import { db } from '@/mock-server/db';

import { ALL_DATES, filterTransactions } from '../model/filterTransactions';

const getIds = (
  ...args: Parameters<typeof filterTransactions> extends [unknown, ...infer R] ? R : never
) =>
  filterTransactions(db.transactions.transactionsByChild.chd_101?.items ?? [], ...args).map(
    ({ id }) => id,
  );

it('başlangıç ve bitiş günlerini aralığa dahil eder', () => {
  expect(getIds('ALL', { from: '2026-10-18', to: '2026-10-21' })).toEqual([
    'trx_9003',
    'trx_9004',
    'trx_9005',
  ]);
});

it('tek uç seçildiğinde diğer uç sınırsızdır', () => {
  expect(getIds('ALL', { ...ALL_DATES, to: '2026-10-05' })).toEqual(['trx_9008']);
});

it('tarih ve işlem türünü birlikte uygular', () => {
  expect(getIds('INCOME', { from: '2026-10-10', to: null })).toEqual(['trx_9003']);
});
