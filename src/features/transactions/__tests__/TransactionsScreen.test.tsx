import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { DeviceEventEmitter } from 'react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

const setup = async (childId: string) => {
  const result = await renderWithNavigation([
    { name: 'Children' },
    { name: 'Transactions', params: { childId, childName: 'Can Yılmaz' } },
  ]);
  await screen.findByTestId('tab-ALL');
  return result;
};

it('sekmeye göre filtreler', async () => {
  await setup('chd_101');
  expect(screen.getByTestId('transaction-trx_9001')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('tab-INCOME'));
  expect(screen.queryByTestId('transaction-trx_9001')).toBeNull();
  expect(screen.getByTestId('transaction-trx_9003')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('tab-PENDING_APPROVAL'));
  expect(screen.getAllByTestId(/^transaction-/)).toHaveLength(2);
});

it('arama sonuçları daraltır, temizlenince liste geri gelir', async () => {
  await setup('chd_101');
  await fireEvent.changeText(screen.getByTestId('search-transactions'), 'migros');
  expect(screen.getAllByTestId(/^transaction-/)).toHaveLength(1);

  await fireEvent.changeText(screen.getByTestId('search-transactions'), 'yok böyle');
  expect(screen.getByText('“yok böyle” aramasıyla eşleşen işlem yok.')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('clear-search'));
  expect(screen.getByTestId('transaction-trx_9001')).toBeOnTheScreen();
});

it('hareketi olmayan çocukta JSON boş durumunu gösterir', async () => {
  await setup('chd_102');
  expect(screen.getByText('Henüz Hesap Hareketi Bulunmuyor')).toBeOnTheScreen();
  expect(screen.queryByTestId('summary-bar')).toBeNull();
});

it('toplu onaydan sonra özet güncellenir ve onay alanı kaybolur', async () => {
  await setup('chd_101');
  await fireEvent.press(screen.getByTestId('approve-all'));
  await fireEvent.press(screen.getByTestId('dialog-primary'));

  await waitFor(() => expect(screen.queryByTestId('approve-all')).toBeNull());
  expect(screen.getByText(/1\.169,25 TL/)).toBeOnTheScreen();
});

it('detaydan reddedilen işlem listede reddedildi görünür', async () => {
  const { navigation } = await setup('chd_101');
  await fireEvent.press(screen.getByTestId('transaction-trx_9001'));
  await fireEvent.press(await screen.findByTestId('reject'));

  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Transactions'));
  expect(await screen.findByText('Reddedildi')).toBeOnTheScreen();
  expect(screen.getByText('1 işlem onay bekliyor')).toBeOnTheScreen();
});

it('kayıtlı olmayan işlemde yükleniyor durumunda takılmaz', async () => {
  await renderWithNavigation([
    {
      name: 'TransactionDetail',
      params: { childId: 'chd_101', childName: 'Can Yılmaz', transactionId: 'trx_yok' },
    },
  ]);
  expect(await screen.findByText('İşlem Bulunamadı')).toBeOnTheScreen();
});

const keyboardEvent = {
  duration: 250,
  easing: 'keyboard',
  startCoordinates: { screenX: 0, screenY: 812, width: 375, height: 0 },
  endCoordinates: { screenX: 0, screenY: 476, width: 375, height: 336 },
};

it('klavye açıkken toplu onay çubuğunu gizler', async () => {
  await setup('chd_101');
  expect(screen.getByTestId('approve-all')).toBeOnTheScreen();

  await act(() => DeviceEventEmitter.emit('keyboardDidShow', keyboardEvent));
  expect(screen.queryByTestId('approve-all')).toBeNull();

  await act(() => DeviceEventEmitter.emit('keyboardDidHide', keyboardEvent));
  expect(screen.getByTestId('approve-all')).toBeOnTheScreen();
});
