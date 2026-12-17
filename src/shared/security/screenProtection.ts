import { enableAppSwitcherProtectionAsync, preventScreenCaptureAsync } from 'expo-screen-capture';
import { Platform } from 'react-native';

import { isSecurityRelaxed } from './runtime';

export async function enableScreenProtection() {
  if (isSecurityRelaxed()) return;
  if (Platform.OS === 'ios') await enableAppSwitcherProtectionAsync().catch(() => undefined);
  if (!__DEV__) await preventScreenCaptureAsync('app').catch(() => undefined);
}
