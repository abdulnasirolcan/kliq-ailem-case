import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

const setup = () =>
  renderWithNavigation([
    { name: 'Home' },
    { name: 'Children' },
    { name: 'Permissions', params: { childId: 'chd_101', childName: 'Can Yılmaz' } },
  ]);

const press = async (testID: string) => fireEvent.press(await screen.findByTestId(testID));

it('kaydet butonu yalnızca değişiklik varken aktiftir', async () => {
  await setup();
  await screen.findByTestId('perm_qr_operations');
  expect(screen.getByTestId('save-permissions')).toBeDisabled();

  await press('perm_qr_operations');
  expect(screen.getByTestId('save-permissions')).toBeEnabled();

  await press('perm_qr_operations');
  expect(screen.getByTestId('save-permissions')).toBeDisabled();
});

it('ana switch kapanınca alt izinler kapanır ve kilitlenir, açılınca geri gelir', async () => {
  await setup();
  await press('perm_account_active');
  expect(screen.getByTestId('perm_qr_operations')).not.toBeChecked();
  expect(screen.getByTestId('perm_qr_operations')).toBeDisabled();

  await press('perm_account_active');
  expect(screen.getByTestId('perm_qr_operations')).toBeChecked();
});

it('kritik izni yalnızca onaydan sonra açar', async () => {
  await setup();
  await press('perm_money_transfer');
  expect(screen.getByText(/üçüncü kişilere para transferi/)).toBeOnTheScreen();
  await press('dialog-secondary');
  expect(screen.getByTestId('perm_money_transfer')).not.toBeChecked();

  await press('perm_money_transfer');
  await press('dialog-primary');
  expect(screen.getByTestId('perm_money_transfer')).toBeChecked();
});

it('onaylanınca kaydeder, bildirim gösterir ve butonu pasifleştirir', async () => {
  await setup();
  await press('perm_qr_operations');
  await press('save-permissions');
  await press('dialog-primary');

  expect(await screen.findByText('Değişiklikler Kaydedildi')).toBeOnTheScreen();
  expect(screen.getByTestId('save-permissions')).toBeDisabled();
  expect(screen.getByTestId('perm_qr_operations')).not.toBeChecked();
});

it('kaydedilmemiş değişiklik varken çıkmadan önce sorar', async () => {
  const { navigation, routeNames } = await setup();
  await press('perm_qr_operations');
  await act(async () => navigation.goBack());

  expect(await screen.findByText('Kaydedilmemiş değişiklikler var')).toBeOnTheScreen();
  expect(routeNames()).toEqual(['Home', 'Children', 'Permissions']);

  await press('dialog-secondary');
  await waitFor(() => expect(routeNames()).toEqual(['Home', 'Children']));
});

it('kaydetmeden önce hangi izinlerin değişeceğini listeler', async () => {
  await setup();
  await press('perm_qr_operations');
  await press('save-permissions');

  expect(screen.getByText('Kapanacak')).toBeOnTheScreen();
  expect(screen.getByText('• QR Kod ile İşlem Yapma')).toBeOnTheScreen();
  expect(screen.queryByText('Açılacak')).toBeNull();
});
