import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { db } from '@/mock-server/db';
import { renderWithNavigation } from '@/test/renderWithNavigation';

const params = { childId: 'chd_101', childName: 'Can Yılmaz', kind: 'PHYSICAL' } as const;
const press = async (testID: string) => fireEvent.press(await screen.findByTestId(testID));

it('iptal edilen kartın izinleri kapanır ve yeniden açılamaz', async () => {
  const { navigation } = await renderWithNavigation([
    { name: 'Children' },
    { name: 'CancelCard', params },
  ]);
  expect(await screen.findByText('5400 **** **** 3819')).toBeOnTheScreen();
  expect(screen.getByTestId('cancel-card')).toBeDisabled();
  await press('reason-LOST');
  await press('cancel-card');
  await press('dialog-primary');
  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Children'));

  await press('child-chd_101');
  expect(await screen.findByText('5400 **** **** 3819 (İptal)')).toBeOnTheScreen();
  await press('permissions-chd_101');
  await press('tab-CARD_PERMISSIONS');

  expect(screen.getByText('İptal')).toBeOnTheScreen();
  expect(screen.queryByTestId('perm_card_active')).toBeNull();
});

it('sanal kart satırı yalnızca sanal kartı iptal eder', async () => {
  const { navigation } = await renderWithNavigation([{ name: 'Children' }]);
  await press('child-chd_101');
  await press('cancel-virtual-card-chd_101');
  expect(await screen.findByText('5400 **** **** 7421')).toBeOnTheScreen();
  expect(screen.queryByTestId('reason-LOST')).toBeNull();

  await press('reason-STOLEN');
  await press('cancel-card');
  await press('dialog-primary');
  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Children'));
  expect(db.cancelledCardIds).toEqual(['crd_6601']);

  await press('cancel-virtual-card-chd_101');
  expect(await screen.findByText('Bu kart daha önce iptal edildi.')).toBeOnTheScreen();
  expect(screen.queryByTestId('cancel-card')).toBeNull();
});
