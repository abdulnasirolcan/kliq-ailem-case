import type { ChildPermissions } from '@/features/permissions';
import { apiClient } from '@/shared/api';

import { db } from '../db';

it('sınır aşıldığında 409 yanıtını ApiError olarak iletir', async () => {
  db.children.parentInfo.maxAllowedChildren = 2;
  await expect(apiClient.post('/children', { childId: 'chd_103' })).rejects.toMatchObject({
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
