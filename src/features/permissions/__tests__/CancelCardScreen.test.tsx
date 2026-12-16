import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

const params = { childId: 'chd_101', childName: 'Can Yılmaz' };
const press = async (testID: string) => fireEvent.press(await screen.findByTestId(testID));

it('iptal edilen kartın izinleri kapanır ve yeniden açılamaz', async () => {
  const { navigation } = await renderWithNavigation([
    { name: 'Children' },
    { name: 'CancelCard', params },
  ]);
  await press('card-crd_5501');
  expect(screen.getByTestId('cancel-card')).toBeDisabled();
  await press('reason-LOST');
  await press('cancel-card');
  await press('dialog-primary');
  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Children'));

  await press('child-chd_101');
  expect(await screen.findByText('5400 **** **** 3819 (İptal)')).toBeOnTheScreen();
  await press('permissions-chd_101');
  await press('tab-CARD_PERMISSIONS');

  expect(screen.getByText('İPTAL')).toBeOnTheScreen();
  expect(screen.queryByTestId('perm_card_active')).toBeNull();
});
