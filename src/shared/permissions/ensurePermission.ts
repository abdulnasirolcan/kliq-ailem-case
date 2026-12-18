import { Alert, Linking } from 'react-native';
import { t } from '@/shared/i18n';

interface PermissionStatus {
  granted: boolean;
  canAskAgain: boolean;
}

interface PermissionRequest {
  get: () => Promise<PermissionStatus>;
  request: () => Promise<PermissionStatus>;
  title: string;
  deniedMessage: string;
}

export const openSettingsAlert = (title: string, message: string) =>
  Alert.alert(title, message, [
    { text: t('Vazgeç'), style: 'cancel' },
    { text: t('Ayarları Aç'), onPress: () => void Linking.openSettings() },
  ]);

export async function ensurePermission({
  get,
  request,
  title,
  deniedMessage,
}: PermissionRequest): Promise<boolean> {
  try {
    const current = await get();
    if (current.granted) return true;
    const next = current.canAskAgain ? await request() : current;
    if (next.granted) return true;
    if (!next.canAskAgain) openSettingsAlert(title, deniedMessage);
    return false;
  } catch {
    return false;
  }
}
