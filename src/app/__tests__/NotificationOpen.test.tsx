import { render, screen } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';

jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual<{ default: object }>('react-native-safe-area-context/jest/mock').default,
);

it('bildirime dokunarak açılan uygulama ilgili çocuğun hesap hareketlerine gider', async () => {
  jest.mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValueOnce({
    notification: {
      request: { content: { data: { childId: 'chd_101', childName: 'Can Yılmaz' } } },
    },
  } as unknown as Notifications.NotificationResponse);
  const { App } = jest.requireActual<typeof import('../App')>('../App');

  await render(<App />);

  expect(await screen.findByText('Hesap Hareketleri', {}, { timeout: 5000 })).toBeOnTheScreen();
});
