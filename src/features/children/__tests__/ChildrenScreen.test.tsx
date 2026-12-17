import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { db } from '@/mock-server/db';
import { renderWithNavigation } from '@/test/renderWithNavigation';

it('onay bekleyen işlemi olan çocuğu ve kalan hakkı gösterir', async () => {
  await renderWithNavigation([{ name: 'Home' }, { name: 'Children' }]);

  expect(await screen.findByText('2 onay')).toBeOnTheScreen();
  expect(screen.getByText('2/4 çocuk')).toBeOnTheScreen();
});

it('kaldırılan çocuk listeden çıkar ve yeniden eklenebilir', async () => {
  await renderWithNavigation([{ name: 'Home' }, { name: 'Children' }]);
  await fireEvent.press(await screen.findByTestId('child-chd_101'));
  await fireEvent.press(screen.getByTestId('remove-chd_101'));
  await fireEvent.press(screen.getByTestId('dialog-primary'));
  await waitFor(() => expect(screen.queryByTestId('child-chd_101')).toBeNull());

  await fireEvent.press(screen.getByTestId('add-child'));
  expect(await screen.findByTestId('select-chd_101')).toBeOnTheScreen();
});

it('üyeliği başlamamış çocuğun detayını açmaz, bilgi verir', async () => {
  const child = db.children.registeredChildren[1];
  if (child) child.status = 'PENDING';
  await renderWithNavigation([{ name: 'Home' }, { name: 'Children' }]);
  await fireEvent.press(await screen.findByTestId('child-chd_102'));

  expect(screen.getByText('Onay Bekliyor')).toBeOnTheScreen();
  expect(screen.getByText(/Üyelik süreci aktifleştirildiğinde/)).toBeOnTheScreen();
  expect(screen.getByTestId('child-chd_102')).not.toBeExpanded();

  await fireEvent.press(screen.getByText('Hatırlatma Gönder'));
  expect(await screen.findByText('Hatırlatma gönderildi')).toBeOnTheScreen();
});

it('hiç çocuk yokken tanıtım kartını gösterir, sekmeyle içerik değişir', async () => {
  db.children.registeredChildren = [];
  await renderWithNavigation([{ name: 'Home' }, { name: 'Children' }]);

  expect(await screen.findByText('Henüz Aile Üyesi Eklemedin')).toBeOnTheScreen();
  expect(screen.getByText('Çocuğunun Kliq Yolculuğu Başlasın')).toBeOnTheScreen();
  expect(screen.getByTestId('motivation-tab-journey')).toBeSelected();

  await fireEvent.press(screen.getByTestId('motivation-tab-control'));
  expect(screen.getByText('Kontrol Sende, Deneyim Çocuğunda')).toBeOnTheScreen();
  expect(screen.getByTestId('motivation-tab-control')).toBeSelected();
});

it('çocuk varken tanıtım kartını göstermez', async () => {
  await renderWithNavigation([{ name: 'Home' }, { name: 'Children' }]);

  expect(await screen.findByTestId('child-chd_101')).toBeOnTheScreen();
  expect(screen.queryByTestId('family-motivation')).toBeNull();
});
