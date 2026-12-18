import { authenticateAsync, getEnrolledLevelAsync, SecurityLevel } from 'expo-local-authentication';

import { showToast } from '@/shared/ui';

import { isDevelopmentSimulator, isSecurityRelaxed } from './runtime';
import { t } from '@/shared/i18n';

export type IdentityResult = 'CONFIRMED' | 'CANCELLED' | 'FAILED';

const CANCEL_ERRORS = new Set(['user_cancel', 'system_cancel', 'app_cancel']);

export async function confirmIdentity(promptMessage: string): Promise<IdentityResult> {
  if (isSecurityRelaxed() || isDevelopmentSimulator()) return 'CONFIRMED';
  const level = await getEnrolledLevelAsync().catch(() => SecurityLevel.NONE);
  if (level === SecurityLevel.NONE) return 'CONFIRMED';

  const result = await authenticateAsync({
    promptMessage,
    cancelLabel: t('Vazgeç'),
    fallbackLabel: t('Cihaz şifresini kullan'),
    disableDeviceFallback: false,
  }).catch(() => null);

  if (result?.success) return 'CONFIRMED';
  return result && CANCEL_ERRORS.has(result.error) ? 'CANCELLED' : 'FAILED';
}

export async function runWithIdentity(promptMessage: string, action: () => void) {
  const result = await confirmIdentity(promptMessage);
  if (result === 'CONFIRMED') {
    action();
  } else if (result === 'FAILED') {
    showToast({
      type: 'ERROR',
      title: t('Kimlik doğrulanamadı'),
      message: t('İşleme devam etmek için kimliğinizi doğrulayın.'),
    });
  }
}
