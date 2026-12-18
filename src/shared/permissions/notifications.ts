import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { ensurePermission } from './ensurePermission';
import { t } from '@/shared/i18n';

const APPROVALS_CHANNEL = 'approvals';

export function configureNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: () =>
      Promise.resolve({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
  });
  if (Platform.OS === 'android') {
    void Notifications.setNotificationChannelAsync(APPROVALS_CHANNEL, {
      name: t('Onay bekleyen işlemler'),
      importance: AndroidImportance.HIGH,
    }).catch(() => undefined);
  }
}

export const ensureNotificationPermission = () =>
  ensurePermission({
    get: () => Notifications.getPermissionsAsync(),
    request: () => Notifications.requestPermissionsAsync(),
    title: t('Bildirim izni kapalı'),
    deniedMessage: t(
      'Onay bekleyen işlemlerden haberdar olmak için Ayarlar’dan bildirimlere izin verin.',
    ),
  });

export interface LocalNotification {
  title: string;
  body: string;
  data: Record<string, string>;
}

export const showLocalNotification = ({ title, body, data }: LocalNotification) =>
  Notifications.scheduleNotificationAsync({
    content: { title, body, data },
    trigger: Platform.OS === 'android' ? { channelId: APPROVALS_CHANNEL } : null,
  });

export function onNotificationOpened(handle: (data: Record<string, unknown>) => void) {
  void Notifications.getLastNotificationResponseAsync()
    .then((response) => {
      if (response) handle(response.notification.request.content.data ?? {});
    })
    .catch(() => undefined);
  const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
    handle(response.notification.request.content.data ?? {}),
  );
  return () => subscription.remove();
}
