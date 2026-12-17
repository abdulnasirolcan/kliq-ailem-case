import JailMonkey from 'jail-monkey';

import { isExpoGo, isSecurityRelaxed } from './runtime';

export type DeviceIntegrity = 'TRUSTED' | 'COMPROMISED' | 'UNCHECKED';

export function checkDeviceIntegrity(): DeviceIntegrity {
  if (isExpoGo() || isSecurityRelaxed()) return 'UNCHECKED';
  try {
    return JailMonkey.isJailBroken() || JailMonkey.hookDetected() ? 'COMPROMISED' : 'TRUSTED';
  } catch {
    return 'COMPROMISED';
  }
}
