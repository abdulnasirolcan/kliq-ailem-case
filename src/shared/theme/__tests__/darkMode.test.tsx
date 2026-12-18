import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { Button, Card } from '@/shared/ui';

import { darkColors, lightColors } from '../colors';

const mockScheme = jest.fn<'light' | 'dark', []>(() => 'light');

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: () => mockScheme(),
}));

const backgroundOf = (testID: string) =>
  StyleSheet.flatten(screen.getByTestId(testID).props.style).backgroundColor;

it('sistem karanlık moddayken yüzeyler koyu palete geçer, marka rengi korunur', async () => {
  mockScheme.mockReturnValue('dark');
  await render(
    <Card testID="card">
      <Button testID="primary" title="Devam Et" onPress={() => {}} />
    </Card>,
  );

  expect(backgroundOf('card')).toBe(darkColors.surface);
  expect(backgroundOf('primary')).toBe(lightColors.primary);
  expect(screen.getByText('Devam Et')).toHaveStyle({ color: darkColors.onPrimary });
});

it('açık modda açık palet kullanılır', async () => {
  mockScheme.mockReturnValue('light');
  await render(<Card testID="card" />);

  expect(backgroundOf('card')).toBe(lightColors.surface);
});
