import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { db } from '@/mock-server/db';
import { renderWithNavigation } from '@/test/renderWithNavigation';

jest.mock('expo-clipboard', () => ({
  isPasteButtonAvailable: false,
  hasStringAsync: () => Promise.resolve(true),
  getStringAsync: () =>
    Promise.resolve('Ayşe Kaya\nIBAN: TR18 0006 2001 1900 0006 6723 15\nTeşekkürler'),
  addClipboardListener: () => ({ remove: () => undefined }),
  setStringAsync: () => Promise.resolve(true),
}));

afterEach(() => onlineManager.setOnline(true));

const open = () => renderWithNavigation([{ name: 'Home' }, { name: 'Transfer' }]);

const fillValidTransfer = async () => {
  await fireEvent.changeText(
    await screen.findByTestId('transfer-iban'),
    'TR18 0006 2001 1900 0006 6723 15',
  );
  await fireEvent.changeText(screen.getByTestId('transfer-name'), 'Ayşe Kaya');
  await fireEvent.changeText(screen.getByTestId('transfer-amount'), '1.250,5');
};

it('panodaki mesajdan IBAN’ı ayıklar ve kuruşlu tutarı FAST ile gönderir', async () => {
  const { navigation } = await open();
  await fireEvent.press(await screen.findByTestId('clipboard-paste'));

  expect(await screen.findByDisplayValue('18 0006 2001 1900 0006 6723 15')).toBeOnTheScreen();
  expect(screen.getByTestId('transfer-bank')).toHaveTextContent('Garanti BBVA');
  expect(screen.queryByTestId('clipboard-iban')).toBeNull();

  await fireEvent.changeText(screen.getByTestId('transfer-name'), 'Ayşe Kaya');
  await fireEvent.changeText(screen.getByTestId('transfer-amount'), '1.250,5');
  expect(screen.getByDisplayValue('1.250,5')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('send-transfer'));
  expect(screen.getByText(/TR18 0006 2001 1900 0006 6723 15/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('dialog-primary'));

  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Home'));
  expect(db.wallet.balance).toBe(254249.5);
  expect(db.wallet.transactions[0]).toMatchObject({
    title: 'Ayşe Kaya',
    channel: 'FAST_TRANSFER',
    counterpartyIban: 'TR180006200119000006672315',
    formattedAmount: '-1.250,50 TL',
  });
});

it('hatalı IBAN’ı, kendi IBAN’ını ve algoritmaya uymayan TCKN’yi kabul etmez', async () => {
  await open();
  const iban = await screen.findByTestId('transfer-iban');

  await fireEvent.changeText(iban, 'TR19 0006 2001 1900 0006 6723 15');
  expect(screen.getByText('IBAN hatalı görünüyor. Lütfen kontrol edin.')).toBeOnTheScreen();

  await fireEvent.changeText(iban, db.wallet.iban);
  expect(screen.getByText('Kendi hesabınıza FAST ile gönderim yapamazsınız.')).toBeOnTheScreen();

  await fireEvent.press(screen.getByText('TCKN ile'));
  await fireEvent.changeText(screen.getByTestId('transfer-identity'), '12345678951');
  expect(screen.getByText('Geçerli bir TCKN girin.')).toBeOnTheScreen();

  await fireEvent.changeText(screen.getByTestId('transfer-identity'), '12345678950');
  expect(screen.queryByText('Geçerli bir TCKN girin.')).toBeNull();
  expect(screen.getByTestId('send-transfer')).toBeDisabled();
});

it('çevrimdışıyken göndermeye izin vermez, bağlantı gelince açar', async () => {
  await open();
  await fillValidTransfer();
  expect(screen.getByTestId('send-transfer')).toBeEnabled();

  await act(() => onlineManager.setOnline(false));
  expect(screen.getByTestId('transfer-offline')).toBeOnTheScreen();
  expect(screen.getByTestId('send-transfer')).toBeDisabled();

  await act(() => onlineManager.setOnline(true));
  expect(screen.queryByTestId('transfer-offline')).toBeNull();
  expect(screen.getByTestId('send-transfer')).toBeEnabled();
});
