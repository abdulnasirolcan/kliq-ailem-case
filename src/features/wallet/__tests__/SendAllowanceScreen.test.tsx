import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { db } from '@/mock-server/db';
import { renderWithNavigation } from '@/test/renderWithNavigation';

const setup = (childId: string) =>
  renderWithNavigation([
    { name: 'Home' },
    { name: 'Children' },
    { name: 'Transactions', params: { childId, childName: 'Zeynep Yılmaz' } },
  ]);

it('boş durumdan gönderilen harçlık hareketlere ve bakiyelere yansır', async () => {
  const { navigation } = await setup('chd_102');
  await fireEvent.press(await screen.findByText('Harçlık Gönder'));
  await fireEvent.press(await screen.findByTestId('amount-250'));
  await fireEvent.press(screen.getByTestId('send-allowance'));
  await fireEvent.press(screen.getByTestId('dialog-primary'));

  await waitFor(() => expect(navigation.getCurrentRoute()?.name).toBe('Transactions'));
  expect(await screen.findByText('+250,00 TL')).toBeOnTheScreen();
  expect(db.wallet.formattedBalance).toBe('255.250,00 TL');
  expect(db.children.registeredChildren[1]?.account?.formattedBalance).toBe('250,00 TL');
});

it('bakiyeden yüksek tutarda göndermeye izin vermez', async () => {
  await renderWithNavigation([{ name: 'SendAllowance', params: { childId: 'chd_101' } }]);
  await fireEvent.changeText(await screen.findByTestId('allowance-amount'), '255501');

  expect(screen.getByText('Bakiyeniz bu tutar için yeterli değil.')).toBeOnTheScreen();
  expect(screen.getByTestId('send-allowance')).toBeDisabled();
});
