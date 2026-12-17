import { setStringAsync } from 'expo-clipboard';
import { initializeSslPinning } from 'react-native-ssl-public-key-pinning';

import { apiClient } from '@/shared/api';

import { CLIPBOARD_CLEAR_MS, copySensitiveText } from '../copySensitiveText';
import { secureStorage } from '../secureStorage';
import { enableSslPinning } from '../sslPinning';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));

const setClipboard = jest.mocked(setStringAsync);

describe('pano', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('kopyalanan bilgiyi bir dakika sonra siler, yeni kopya süreyi yeniler', async () => {
    await copySensitiveText('TR44');
    jest.advanceTimersByTime(CLIPBOARD_CLEAR_MS - 1000);
    await copySensitiveText('TR55');
    jest.advanceTimersByTime(CLIPBOARD_CLEAR_MS - 1000);
    expect(setClipboard).not.toHaveBeenCalledWith('');

    jest.advanceTimersByTime(1000);
    expect(setClipboard).toHaveBeenLastCalledWith('');
  });
});

it('saklanan erişim anahtarını isteklere ekler', async () => {
  const seen: (string | undefined)[] = [];
  const adapter = apiClient.defaults.adapter;
  apiClient.defaults.adapter = (config) => {
    seen.push(config.headers.get('Authorization')?.toString());
    return Promise.resolve({ data: null, status: 200, statusText: 'OK', headers: {}, config });
  };

  await apiClient.get('/ping');
  await secureStorage.setAccessToken('abc');
  await apiClient.get('/ping');
  await secureStorage.clearAccessToken();
  await apiClient.get('/ping');

  apiClient.defaults.adapter = adapter;
  expect(seen).toEqual([undefined, 'Bearer abc', undefined]);
});

it('SSL pinning yalnızca adres ve en az iki anahtar verilince açılır', async () => {
  await expect(enableSslPinning({})).resolves.toBe(false);
  await expect(enableSslPinning({ host: 'api.kliq.com', publicKeys: 'a=' })).resolves.toBe(false);
  expect(initializeSslPinning).not.toHaveBeenCalled();

  await expect(enableSslPinning({ host: 'api.kliq.com', publicKeys: 'a=, b=' })).resolves.toBe(
    true,
  );
  expect(initializeSslPinning).toHaveBeenCalledWith({
    'api.kliq.com': { includeSubdomains: false, publicKeyHashes: ['a=', 'b='] },
  });
});
