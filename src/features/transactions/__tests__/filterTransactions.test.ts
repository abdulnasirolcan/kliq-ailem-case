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

it.each([
  ['ISTANBULKART', ['trx_9005']],
  ['kirtasiye', ['trx_9002']],
  ['125,50', ['trx_9004']],
  ['yılmaz egitim', ['trx_9008']],
  ['  ', 8],
  ['bulunmayan', []],
])('"%s" aramasını Türkçe karakterden ve harf boyutundan bağımsız yapar', (search, expected) => {
  const ids = getIds('ALL', ALL_DATES, search);
  if (typeof expected === 'number') expect(ids).toHaveLength(expected);
  else expect(ids).toEqual(expected);
});

it('aramayı sekme ve tarihle birlikte uygular', () => {
  expect(getIds('INCOME', { from: '2026-10-10', to: null }, 'harçlık')).toEqual(['trx_9003']);
});
