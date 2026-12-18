import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

it('bakiyeyi gizler, tercih korunur ve tekrar gösterilebilir', async () => {
  await renderWithNavigation([{ name: 'Home' }]);
  expect(await screen.findByText('255.500,00 TL')).toBeOnTheScreen();

  await fireEvent.press(screen.getByLabelText('Bakiyeyi gizle'));
  expect(screen.getByTestId('wallet-balance')).toHaveTextContent('•••••• TL');
  expect(screen.queryByText('255.500,00 TL')).toBeNull();

  await fireEvent.press(screen.getByLabelText('Bakiyeyi göster'));
  expect(screen.getByTestId('wallet-balance')).toHaveTextContent('255.500,00 TL');
});
