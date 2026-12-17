import { render, screen } from '@testing-library/react-native';
import JailMonkey from 'jail-monkey';

jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual<{ default: object }>('react-native-safe-area-context/jest/mock').default,
);

it('root/jailbreak cihazda uygulama yerine uyarı ekranını gösterir', async () => {
  jest.mocked(JailMonkey).isJailBroken.mockReturnValue(true);
  const { App } = jest.requireActual<typeof import('../App')>('../App');

  await render(<App />);

  expect(await screen.findByText('Cihazınız Güvenli Değil')).toBeOnTheScreen();
  expect(screen.queryByText('255.500,00 TL')).toBeNull();
});
