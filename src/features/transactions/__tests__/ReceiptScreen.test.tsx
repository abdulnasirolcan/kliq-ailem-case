import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

import { db } from '@/mock-server/db';
import { renderWithNavigation } from '@/test/renderWithNavigation';

import { createReceiptHtml } from '../model/receiptHtml';
import type { Receipt } from '../model/types';

jest.mock('expo-file-system', () => ({
  Paths: { cache: 'file:///cache' },
  File: class {
    uri: string;
    constructor(...parts: string[]) {
      this.uri = parts.join('/');
    }
    create = () => {};
    write = () => {};
  },
}));
jest.mock('expo-print', () => ({ printToFileAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }));

const openDetail = (transactionId: string) =>
  renderWithNavigation([
    { name: 'Home' },
    {
      name: 'TransactionDetail',
      params: { childId: 'chd_101', childName: 'Can Yılmaz', transactionId },
    },
  ]);

beforeEach(() => {
  jest
    .mocked(printToFileAsync)
    .mockResolvedValue({ uri: '', numberOfPages: 1, base64: 'JVBERi0=' });
  jest.mocked(shareAsync).mockResolvedValue(undefined);
});

it('dekontta tarafları gösterir ve PDF olarak paylaşır', async () => {
  await openDetail('trx_9003');
  await fireEvent.press(await screen.findByTestId('view-receipt'));

  expect(await screen.findByText('TR12 0850 1111 0112 0113 0114 05')).toBeOnTheScreen();
  expect(screen.getByText('TR44 0006 2001 0420 0008 8912 03')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('share-receipt'));
  await waitFor(() =>
    expect(shareAsync).toHaveBeenCalledWith(
      'file:///cache/Kliq-Dekont-DKT-9003.pdf',
      expect.anything(),
    ),
  );
});

it('PDF oluşturulamazsa hata gösterir ve tekrar denenebilir', async () => {
  jest.mocked(printToFileAsync).mockRejectedValue(new Error('print'));
  await openDetail('trx_9003');
  await fireEvent.press(await screen.findByTestId('view-receipt'));
  await fireEvent.press(await screen.findByTestId('share-receipt'));

  expect(await screen.findByText('Dekont paylaşılamadı')).toBeOnTheScreen();
  expect(screen.getByTestId('share-receipt')).toBeEnabled();
});

it('tekrarla, harçlığı aynı çocuk ve tutarla açar', async () => {
  await openDetail('trx_9003');
  await fireEvent.press(await screen.findByTestId('repeat'));
  expect(await screen.findByTestId('allowance-amount')).toHaveDisplayValue('2.000');

  await fireEvent.press(screen.getByTestId('send-allowance'));
  await fireEvent.press(screen.getByTestId('dialog-primary'));
  await waitFor(() => expect(db.wallet.formattedBalance).toBe('253.500,00 TL'));
});

it('harcamada dekont sunar, tekrarla sunmaz', async () => {
  await openDetail('trx_9004');
  expect(await screen.findByTestId('view-receipt')).toBeOnTheScreen();
  expect(screen.queryByTestId('repeat')).toBeNull();
});

it('onay bekleyen işlemde dekont sunmaz', async () => {
  await openDetail('trx_9001');
  expect(await screen.findByTestId('approve')).toBeOnTheScreen();
  expect(screen.queryByTestId('view-receipt')).toBeNull();
});

it('ana sayfa simgesi ana sayfaya döner', async () => {
  const { navigation } = await openDetail('trx_9004');
  await fireEvent.press(await screen.findByTestId('go-home'));
  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Home'));
});

it('PDF içeriğinde özel karakterleri kaçışlar', () => {
  const party = { name: 'D&R <Kitap>', iban: null };
  const receipt: Receipt = {
    receiptNo: 'DKT-1',
    transactionId: 'trx_1',
    holder: party,
    amount: 30000,
    currency: 'TRY',
    sender: party,
    receiver: party,
    type: 'EXPENSE',
    category: 'Eğitim',
    formattedDate: '1 Eki 2026',
    channel: 'POS_CHIP',
    formattedAmount: '1,00 TL',
    formattedFee: '0,00 TL',
    formattedTotal: '1,00 TL',
  };
  const html = createReceiptHtml(receipt);
  expect(html).toContain('D&amp;R &lt;KİTAP&gt;');
  expect(html).toContain('DKT-1');
  expect(html).toContain('print-color-adjust: exact');
  expect(html).toContain('YALNIZ OtuzBinTL.');
  expect(html).toContain('- 1,00 TL');
});
