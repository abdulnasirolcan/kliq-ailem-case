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

it('kaydederken tam ekran yükleme gösterir ve ekrandan çıkmayı engeller', async () => {
  const { navigation, routeNames } = await setup();
  await press('perm_qr_operations');
  await press('save-permissions');
  await press('dialog-primary');

  expect(screen.getByTestId('loading-overlay')).toBeOnTheScreen();
  expect(screen.getByTestId('loading-animation')).toBeOnTheScreen();
  await act(async () => navigation.goBack());
  expect(routeNames()).toEqual(['Home', 'Children', 'Permissions']);
  expect(screen.queryByText('Kaydedilmemiş değişiklikler var')).toBeNull();

  expect(await screen.findByText('Değişiklikler Kaydedildi')).toBeOnTheScreen();
  expect(screen.queryByTestId('loading-overlay')).toBeNull();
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

const typeLimit = async (testID: string, text: string) =>
  fireEvent.changeText(await screen.findByTestId(testID), text);

it('limit alanı yalnızca izin açıkken görünür', async () => {
  await setup();
  expect(await screen.findByTestId('limit_qr_operations')).toBeOnTheScreen();
  expect(screen.queryByTestId('limit_money_transfer')).toBeNull();

  await press('perm_money_transfer');
  await press('dialog-primary');
  expect(screen.getByTestId('limit_money_transfer')).toBeOnTheScreen();
});

it('geçersiz limitte kaydetmez, geçerli limiti kaydeder', async () => {
  await setup();
  await typeLimit('limit_qr_operations', '1000001');
  expect(screen.getByText(/En fazla 1\.000\.000,00 TL/)).toBeOnTheScreen();
  expect(screen.getByTestId('save-permissions')).toBeDisabled();

  await typeLimit('limit_qr_operations', '2500');
  await press('save-permissions');
  expect(screen.getByText('• QR İşlem Limiti (Aylık): 2.500,00 TL')).toBeOnTheScreen();
  await press('dialog-primary');

  expect(await screen.findByText('Değişiklikler Kaydedildi')).toBeOnTheScreen();
  expect(screen.getByTestId('limit_qr_operations')).toHaveDisplayValue('2.500');
  expect(screen.getByTestId('save-permissions')).toBeDisabled();
});

it('kapatılan iznin limit değişikliğini yok sayar', async () => {
  await setup();
  await typeLimit('limit_qr_operations', '0');
  expect(screen.getByTestId('save-permissions')).toBeDisabled();

  await press('perm_qr_operations');
  expect(screen.getByTestId('save-permissions')).toBeEnabled();
});
