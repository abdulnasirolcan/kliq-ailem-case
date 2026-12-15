import { fireEvent, screen, waitFor } from '@testing-library/react-native';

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
