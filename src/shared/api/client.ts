import { create, isCancel } from 'axios';

import { getLanguage } from '@/shared/i18n';
import { secureStorage } from '../security/secureStorage';
import { ApiError } from './ApiError';

export const DEFAULT_API_URL = 'https://api.kliq.invalid/v1';

export const apiClient = create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL,
  timeout: 10_000,
});

apiClient.interceptors.request.use(async (config) => {
  if (!config.headers.has('Accept-Language')) config.headers.set('Accept-Language', getLanguage());
  const token = await secureStorage.getAccessToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

apiClient.interceptors.response.use(undefined, (error: unknown) =>
  Promise.reject(isCancel(error) ? error : ApiError.from(error)),
);
