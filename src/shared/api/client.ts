import { create, isCancel } from 'axios';

import { secureStorage } from '../security/secureStorage';
import { ApiError } from './ApiError';

export const apiClient = create({
  baseURL: 'https://api.kliq.invalid/v1',
  timeout: 10_000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await secureStorage.getAccessToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

apiClient.interceptors.response.use(undefined, (error: unknown) =>
  Promise.reject(isCancel(error) ? error : ApiError.from(error)),
);
