import { onlineManager, QueryClient } from '@tanstack/react-query';

import { ApiError } from './ApiError';

const MAX_RETRIES = 2;

export const shouldRetry = (failureCount: number, error: unknown) =>
  failureCount < MAX_RETRIES && onlineManager.isOnline() && ApiError.from(error).isRetryable;

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        networkMode: 'always',
        retry: shouldRetry,
      },
    },
  });
