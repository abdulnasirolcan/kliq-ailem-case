import { initializeSslPinning, isSslPinningAvailable } from 'react-native-ssl-public-key-pinning';

import { isExpoGo } from './runtime';

export interface PinningConfig {
  host?: string;
  publicKeys?: string;
}

const readConfig = (): PinningConfig => ({
  host: process.env.EXPO_PUBLIC_API_HOST,
  publicKeys: process.env.EXPO_PUBLIC_API_PUBLIC_KEYS,
});

export async function enableSslPinning(config: PinningConfig = readConfig()) {
  const publicKeys = (config.publicKeys ?? '')
    .split(',')
    .map((key) => key.trim())
    .filter(Boolean);

  if (!config.host || publicKeys.length < 2) return false;
  if (isExpoGo() || !isSslPinningAvailable()) return false;

  await initializeSslPinning({
    [config.host]: { includeSubdomains: false, publicKeyHashes: publicKeys },
  });
  return true;
}
