import { onlineManager } from '@tanstack/react-query';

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

const transfer = (overrides: Record<string, unknown> = {}) => ({
  recipient: { kind: 'IBAN', iban: 'TR180006200119000006672315' },
  recipientName: 'ayşe kaya',
  amount: 99.9,
  description: '',
  ...overrides,
});

it('FAST transferini bakiyeden düşer, alıcı IBAN’ını dekonta taşır', async () => {
  await apiClient.post('/wallet/transfers', transfer({ description: ' Kira ' }));
  const [latest] = db.wallet.transactions;
  const receipt = await apiClient.get<{ receiver: { name: string; iban: string } }>(
    `/wallet/transactions/${latest?.id}/receipt`,
  );

  expect(db.wallet.balance).toBe(255400.1);
  expect(latest).toMatchObject({
    title: 'Ayşe Kaya',
    channel: 'FAST_TRANSFER',
    description: 'Kira',
  });
  expect(receipt.data.receiver).toEqual({
    name: 'Ayşe Kaya',
    iban: 'TR180006200119000006672315',
  });
});

it.each([
  [{ recipient: { kind: 'IBAN', iban: 'TR190006200119000006672315' } }, 'INVALID_IBAN'],
  [{ recipient: { kind: 'IBAN', iban: 'TR120850111101120113011405' } }, 'SAME_ACCOUNT'],
  [
    { recipient: { kind: 'IDENTITY_NUMBER', identityNumber: '12345678951' } },
    'INVALID_IDENTITY_NUMBER',
  ],
  [{ recipientName: 'Ayşe' }, 'INVALID_RECIPIENT'],
  [{ amount: 10.005 }, 'INVALID_AMOUNT'],
  [{ amount: 50000.01 }, 'INVALID_AMOUNT'],
])('geçersiz transferi reddeder: %j', async (overrides, code) => {
  await expect(apiClient.post('/wallet/transfers', transfer(overrides))).rejects.toMatchObject({
    code,
    status: 422,
  });
  expect(db.wallet.balance).toBe(255500);
});

it('zaman aşımına uğrayan ödemeyi sunucu yapmış olsa da aynı anahtarla tekrar düşmez', async () => {
  const config = withIdempotencyKey('yavas-baglanti');

  await expect(
    apiClient.post('/children/chd_101/allowances', { amount: 100 }, { ...config, timeout: 300 }),
  ).rejects.toMatchObject({
    code: 'ECONNABORTED',
    message: 'Bağlantınız yavaş olduğu için yanıt alınamadı. Lütfen tekrar deneyin.',
  });
  expect(db.wallet.balance).toBe(255400);

  await apiClient.post('/children/chd_101/allowances', { amount: 100 }, config);
  expect(db.wallet.balance).toBe(255400);
});

it('kesintili ağda yanıtı kaybolan isteği tekrarlayınca ilk sonucu döner', async () => {
  process.env.EXPO_PUBLIC_MOCK_NETWORK = 'flaky';
  jest
    .spyOn(Math, 'random')
    .mockReturnValueOnce(0)
    .mockReturnValueOnce(0.9)
    .mockReturnValueOnce(0.1);
  const config = withIdempotencyKey('kayip-yanit');

  try {
    await expect(
      apiClient.post('/children/chd_101/allowances', { amount: 100 }, config),
    ).rejects.toMatchObject({ code: 'ERR_NETWORK' });
    expect(db.wallet.balance).toBe(255400);

    jest.spyOn(Math, 'random').mockReturnValue(0.9);
    const { data } = await apiClient.post<{ balance: number }>(
      '/children/chd_101/allowances',
      { amount: 100 },
      config,
    );
    expect(data.balance).toBe(255400);
  } finally {
    delete process.env.EXPO_PUBLIC_MOCK_NETWORK;
  }
});

it('çevrimdışıyken isteği sunucuya ulaştırmaz', async () => {
  onlineManager.setOnline(false);
  try {
    await expect(
      apiClient.post('/children/chd_101/allowances', { amount: 100 }),
    ).rejects.toMatchObject({ code: 'OFFLINE' });
    expect(db.wallet.balance).toBe(255500);
  } finally {
    onlineManager.setOnline(true);
  }
});
