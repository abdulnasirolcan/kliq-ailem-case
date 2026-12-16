import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { db } from '@/mock-server/db';
import { apiClient } from '@/shared/api';
import { renderWithNavigation } from '@/test/renderWithNavigation';

const press = async (testID: string) => fireEvent.press(await screen.findByTestId(testID));

it('yüklenen para bakiyeye ve hareketlere yansır', async () => {
  const { navigation } = await renderWithNavigation([{ name: 'Home' }]);
  await press('action-Yükle');
  await press('bank-bnk_2');
  await press('amount-1000');
  await press('top-up');
  await press('dialog-primary');

  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Home'));
  expect(await screen.findByText('256.500,00 TL')).toBeOnTheScreen();
  expect(screen.getByText('Ziraat Bankası')).toBeOnTheScreen();
});

it('yükleme sınırını aşan tutarı kabul etmez', async () => {
  await renderWithNavigation([{ name: 'TopUp' }]);
  await press('bank-bnk_1');
  await fireEvent.changeText(screen.getByTestId('top-up-amount'), '100001');

  expect(screen.getByText('Tek seferde en fazla 100.000,00 TL girebilirsiniz.')).toBeOnTheScreen();
  expect(screen.getByTestId('top-up')).toBeDisabled();
  await expect(
    apiClient.post('/wallet/top-ups', { bankAccountId: 'bnk_1', amount: 100001 }),
  ).rejects.toMatchObject({ code: 'INVALID_AMOUNT', status: 422 });
});

it('para isteği bekleyenlere eklenir, bakiyeyi değiştirmez ve iptal edilebilir', async () => {
  await renderWithNavigation([{ name: 'RequestMoney' }]);
  await press('recipient-cnt_1');
  await press('amount-250');
  await fireEvent.changeText(screen.getByTestId('request-note'), 'Halı saha');
  await press('request-money');

  expect(await screen.findByText('Bekleyen İsteklerim')).toBeOnTheScreen();
  expect(screen.getByText('Halı saha')).toBeOnTheScreen();
  expect(db.wallet.balance).toBe(255500);

  await press(`cancel-${db.walletServices.moneyRequests[0]?.id}`);
  await press('dialog-primary');
  await waitFor(() => expect(screen.queryByText('Bekleyen İsteklerim')).toBeNull());
  expect(db.walletServices.moneyRequests).toHaveLength(0);
});

it('ödenen fatura listeden kalkar ve ikinci kez ödenemez', async () => {
  await renderWithNavigation([{ name: 'PayBill' }]);
  await press('bill-bil_1');
  await press('pay-bill');
  await press('dialog-primary');

  await waitFor(() => expect(screen.queryByTestId('bill-bil_1')).toBeNull());
  expect(screen.getByText('Kullanılabilir bakiyeniz: 254.815,65 TL')).toBeOnTheScreen();
  await expect(apiClient.post('/wallet/bills/bil_1/payment')).rejects.toMatchObject({
    code: 'BILL_ALREADY_PAID',
    status: 409,
  });
});

it('bakiye yetmeyen fatura ödenemez', async () => {
  db.wallet.balance = 100;
  await renderWithNavigation([{ name: 'PayBill' }]);
  await press('bill-bil_1');

  expect(screen.getByText('Bakiyeniz bu fatura için yeterli değil.')).toBeOnTheScreen();
  expect(screen.getByTestId('pay-bill')).toBeDisabled();
});

it('kart dondurulur ve çocuğun kartından kart yetkilerine geçilir', async () => {
  const { navigation } = await renderWithNavigation([{ name: 'Home' }]);
  await press('home-tab-cards');
  await press('freeze-wcd_1');
  expect(await screen.findByText('Donduruldu')).toBeOnTheScreen();
  expect(db.walletServices.cards.map(({ isFrozen }) => isFrozen)).toEqual([true, false]);

  await press('child-card-chd_101');
  expect(navigation.getCurrentRoute()?.name).toBe('Permissions');
  expect(await screen.findByTestId('perm_card_active')).toBeOnTheScreen();
});

it('velinin harçlık işleminde dekont iki tarafı gösterir ve işlem tekrarlanır', async () => {
  const { navigation } = await renderWithNavigation([{ name: 'Home' }]);
  await press('transaction-wlt_3');
  expect(await screen.findByText('Giden Transfer')).toBeOnTheScreen();
  await press('view-receipt');
  expect(await screen.findByText('TR44 0006 2001 0420 0008 8912 03')).toBeOnTheScreen();
  expect(screen.getByText('TR12 0850 1111 0112 0113 0114 05')).toBeOnTheScreen();

  await press('back');
  await press('repeat');
  expect(await screen.findByTestId('allowance-amount')).toHaveDisplayValue('2.000');
  expect(navigation.getCurrentRoute()?.params).toMatchObject({ childId: 'chd_101' });
});

it('velinin harcamasında dekont sunar, tekrarla sunmaz', async () => {
  await renderWithNavigation([{ name: 'WalletTransaction', params: { transactionId: 'wlt_1' } }]);
  expect(await screen.findByTestId('view-receipt')).toBeOnTheScreen();
  expect(screen.queryByTestId('repeat')).toBeNull();
});

it('çocuğun dondurulan kartı kartlarımda görünür', async () => {
  await apiClient.put('/children/chd_101/permissions', {
    permissions: { perm_card_active: false },
    limits: {},
  });
  await renderWithNavigation([{ name: 'Home' }]);
  await press('home-tab-cards');
  expect(await screen.findByText('Donduruldu')).toBeOnTheScreen();
  expect(screen.getByText('Kullanıma kapalı')).toBeOnTheScreen();
});
