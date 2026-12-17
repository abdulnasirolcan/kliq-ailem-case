import type { ChildPermissions } from '@/features/permissions';
import { apiClient, withIdempotencyKey } from '@/shared/api';

import { db } from '../db';

const phone = '5321234567';

it('sınır aşıldığında 409 yanıtını ApiError olarak iletir', async () => {
  db.children.parentInfo.maxAllowedChildren = 2;
  await expect(apiClient.post('/children', { childId: 'chd_103', phone })).rejects.toMatchObject({
    name: 'ApiError',
    code: 'CHILD_LIMIT_REACHED',
    status: 409,
  });
});

it('sonuçlanmış işlem ikinci kez onaylanamaz', async () => {
  const request = { transactionIds: ['trx_9001'], decision: 'APPROVE' };
  await apiClient.post('/children/chd_101/transactions/decisions', request);
  await expect(
    apiClient.post('/children/chd_101/transactions/decisions', request),
  ).rejects.toMatchObject({ code: 'ALREADY_DECIDED' });
});

it('izin kaydı olmayan çocukta her şey kapalı başlar ve kendi kartı görünür', async () => {
  const { data } = await apiClient.get<ChildPermissions>('/children/chd_102/permissions');
  const toggles = data.tabs.flatMap((tab) => [tab.masterToggle, ...tab.permissions]);

  expect(toggles.some(({ isEnabled }) => isEnabled)).toBe(false);
  expect(data.tabs[1]?.cardSummary?.maskedNumber).toBe('5400 **** **** 9012');
});

const getAccount = () => db.children.registeredChildren.find(({ id }) => id === 'chd_101')?.account;

it('onaylanan tutar bakiyeden düşer, reddedilen düşmez', async () => {
  const decide = (transactionIds: string[], decision: string) =>
    apiClient.post('/children/chd_101/transactions/decisions', { transactionIds, decision });

  await decide(['trx_9001'], 'APPROVE');
  expect(getAccount()).toMatchObject({
    balance: 3980.75,
    blockedAmount: 150,
    availableBalance: 3830.75,
    formattedBalance: '3.980,75 TL',
  });

  await decide(['trx_9002'], 'REJECT');
  expect(getAccount()).toMatchObject({ balance: 3980.75, blockedAmount: 0 });
});

it('bakiye yetmiyorsa onayı reddeder ve işlemi beklemede bırakır', async () => {
  const account = getAccount();
  if (account) account.balance = 100;

  await expect(
    apiClient.post('/children/chd_101/transactions/decisions', {
      transactionIds: ['trx_9001'],
      decision: 'APPROVE',
    }),
  ).rejects.toMatchObject({ code: 'INSUFFICIENT_BALANCE', status: 422 });
  expect(db.transactions.transactionsByChild.chd_101?.summary.pendingApprovalCount).toBe(2);
});

it('yeniden eklenen çocuk hesabını korur ama izinleri kapalı başlar', async () => {
  await apiClient.delete('/children/chd_101');
  await apiClient.post('/children', { childId: 'chd_101', phone });
  expect(getAccount()?.balance).toBe(4250.75);

  const { data } = await apiClient.get<ChildPermissions>('/children/chd_101/permissions');
  expect(data.tabs.some(({ masterToggle }) => masterToggle.isEnabled)).toBe(false);
});

it('geçersiz telefonla davet kabul etmez', async () => {
  await expect(
    apiClient.post('/children', { childId: 'chd_103', phone: '212' }),
  ).rejects.toMatchObject({ code: 'INVALID_PHONE', status: 422 });
});

it('kart limiti kaydedilince çocuğun günlük kart limiti de değişir', async () => {
  const update = { permissions: {}, limits: { limit_card: 2000 } };
  await apiClient.put('/children/chd_101/permissions', update);
  expect(getAccount()?.card.dailyLimit).toBe(2000);

  await expect(
    apiClient.put('/children/chd_101/permissions', { ...update, limits: { limit_card: 20001 } }),
  ).rejects.toMatchObject({ code: 'INVALID_LIMIT' });
});

it('aynı işlem anahtarıyla gelen ödemeyi ikinci kez yapmaz, ilk sonucu döner', async () => {
  const config = withIdempotencyKey('anahtar-1');
  const first = await apiClient.post<{ balance: number }>(
    '/children/chd_101/allowances',
    { amount: 100 },
    config,
  );
  const repeated = await apiClient.post<{ balance: number }>(
    '/children/chd_101/allowances',
    { amount: 100 },
    config,
  );
  const wallet = await apiClient.get<{ balance: number }>('/wallet');

  expect(repeated.data.balance).toBe(first.data.balance);
  expect(wallet.data.balance).toBe(first.data.balance);

  await expect(
    apiClient.post('/children/chd_101/allowances', { amount: 200 }, config),
  ).rejects.toMatchObject({ code: 'IDEMPOTENCY_KEY_REUSED', status: 422 });
});
