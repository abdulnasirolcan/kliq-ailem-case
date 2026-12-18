import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { Alert } from 'react-native';

import { renderWithNavigation } from '@/test/renderWithNavigation';

beforeEach(() => jest.mocked(Notifications.scheduleNotificationAsync).mockClear());

it('zil, onay bekleyen işlemleri yerel bildirimle hatırlatır', async () => {
  await renderWithNavigation([{ name: 'Home' }]);
  await fireEvent.press(await screen.findByLabelText('Bildirimler'));

  await waitFor(() => expect(Notifications.scheduleNotificationAsync).toHaveBeenCalled());
  expect(jest.mocked(Notifications.scheduleNotificationAsync).mock.calls[0]?.[0]).toMatchObject({
    content: {
      title: 'Onayınızı bekleyen işlemler var',
      body: 'Can Yılmaz: 2 işlem',
      data: { childId: 'chd_101', childName: 'Can Yılmaz' },
    },
  });
});

it('izin kalıcı reddedilmişse bildirim göndermez, Ayarlar’a yönlendirir', async () => {
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValueOnce({ granted: false, canAskAgain: false } as never);
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await renderWithNavigation([{ name: 'Home' }]);
  await fireEvent.press(await screen.findByLabelText('Bildirimler'));

  await waitFor(() => expect(alert).toHaveBeenCalled());
  expect(alert.mock.calls[0]?.[0]).toBe('Bildirim izni kapalı');
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
});
