import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

const setup = async (childId: string) => {
  const result = await renderWithNavigation([
    { name: 'Children' },
    { name: 'Transactions', params: { childId } },
  ]);
  await screen.findByTestId('tab-ALL', {}, { timeout: 3000 });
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

it('hareketi olmayan çocukta JSON boş durumunu gösterir', async () => {
  await setup('chd_102');
  expect(screen.getByText('Henüz Hesap Hareketi Bulunmuyor')).toBeOnTheScreen();
  expect(screen.queryByTestId('summary-bar')).toBeNull();
});

it('toplu onaydan sonra özet güncellenir ve onay alanı kaybolur', async () => {
  await setup('chd_101');
  await fireEvent.press(screen.getByTestId('approve-all'));
  await fireEvent.press(screen.getByTestId('dialog-primary'));

  await waitFor(() => expect(screen.queryByTestId('approve-all')).toBeNull(), { timeout: 3000 });
  expect(screen.getByText(/1\.169,25 TL/)).toBeOnTheScreen();
});

it('detaydan reddedilen işlem listede reddedildi görünür', async () => {
  const { navigation } = await setup('chd_101');
  await fireEvent.press(screen.getByTestId('transaction-trx_9001'));
  await fireEvent.press(await screen.findByTestId('reject'));

  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Transactions'), {
    timeout: 3000,
  });
  expect(screen.getByText('Reddedildi')).toBeOnTheScreen();
  expect(screen.getByText('1 işlem onay bekliyor')).toBeOnTheScreen();
});
