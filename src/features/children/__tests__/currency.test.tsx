import { fireEvent, screen } from '@testing-library/react-native';

import { db } from '@/mock-server/db';
import { apiClient } from '@/shared/api';
import { renderWithNavigation } from '@/test/renderWithNavigation';

const useDollarAccount = () => {
  const account = db.children.registeredChildren.find(({ id }) => id === 'chd_101')?.account;
  if (account) account.currency = 'USD';
  db.transactions.transactionsByChild.chd_101?.items.forEach((item) => {
    item.currency = 'USD';
  });
};

it('çocuğun hesabı dolar olunca bakiye ve detaylar dolarla gösterilir', async () => {
  useDollarAccount();
  await renderWithNavigation([{ name: 'Home' }, { name: 'Children' }]);

  expect(await screen.findByText('$4.250,75')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('child-chd_101'));
  expect(screen.getAllByText(/^\$[\d.,]+$/).length).toBeGreaterThanOrEqual(4);
  expect(screen.getByText('0,00 TL')).toBeOnTheScreen();
});

it('işlem listesi ve onay özeti hesabın para birimini kullanır', async () => {
  useDollarAccount();
  await renderWithNavigation([
    { name: 'Children' },
    { name: 'Transactions', params: { childId: 'chd_101', childName: 'Can Yılmaz' } },
  ]);

  expect(await screen.findByText('-$270,00')).toBeOnTheScreen();
  expect(screen.getByText('$420,00')).toBeOnTheScreen();
});

it('farklı para birimindeki hesaba TL harçlık gönderilmez', async () => {
  useDollarAccount();
  await expect(
    apiClient.post('/children/chd_101/allowances', { amount: 100 }),
  ).rejects.toMatchObject({ code: 'CURRENCY_MISMATCH' });
});
