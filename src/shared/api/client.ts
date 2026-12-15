import { create, isCancel } from 'axios';

import { ApiError } from './ApiError';

export const apiClient = create({
  baseURL: 'https://api.kliq.invalid/v1',
  timeout: 10_000,
});

apiClient.interceptors.response.use(undefined, (error: unknown) =>
  Promise.reject(isCancel(error) ? error : ApiError.from(error)),
);
