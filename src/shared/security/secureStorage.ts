import {
  deleteItemAsync,
  getItemAsync,
  setItemAsync,
  WHEN_UNLOCKED_THIS_DEVICE_ONLY,
} from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'kliq.accessToken';

const options = { keychainAccessible: WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export const secureStorage = {
  getAccessToken: () => getItemAsync(ACCESS_TOKEN_KEY, options).catch(() => null),
  setAccessToken: (token: string) => setItemAsync(ACCESS_TOKEN_KEY, token, options),
  clearAccessToken: () => deleteItemAsync(ACCESS_TOKEN_KEY, options),
};
