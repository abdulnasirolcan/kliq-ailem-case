import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

it('bakiyeyi gösterir ve harçlıktan sonra günceller', async () => {
  const { navigation } = await renderWithNavigation([{ name: 'Home' }]);
  expect(await screen.findByText('255.500,00 TL')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('action-Gönder'));
  await fireEvent.press(await screen.findByTestId('recipient-chd_101'));
  await fireEvent.press(screen.getByTestId('amount-500'));
  await fireEvent.press(screen.getByTestId('send-allowance'));
  await fireEvent.press(screen.getByTestId('dialog-primary'));

  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Home'));
  expect(await screen.findByText('255.000,00 TL')).toBeOnTheScreen();
});

it('ilk girişte aile kartı tanıtımı açar', async () => {
  const { navigation } = await renderWithNavigation([{ name: 'Home' }]);
  await fireEvent.press(screen.getByTestId('family-banner'));
  expect(navigation.getCurrentRoute()?.name).toBe('Onboarding');
});

it('alt menüden işlemler listesine geçer', async () => {
  await renderWithNavigation([{ name: 'Home' }]);
  await fireEvent.press(screen.getByTestId('home-tab-operations'));
  expect(screen.getByTestId('menu-family')).toBeOnTheScreen();
});

it('kampanya alanında tanıtım içeriğinden gelen slaytları gösterir', async () => {
  const { navigation } = await renderWithNavigation([{ name: 'Home' }]);
  expect(await screen.findByText('Hesap Hareketlerini Anlık Takip Edin')).toBeOnTheScreen();
  expect(screen.getByText('Yetki ve Limitler')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('home-banner-slide_3'));
  expect(navigation.getCurrentRoute()?.name).toBe('Onboarding');
});
