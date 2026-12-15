import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './ApiError';

const MAX_RETRIES = 2;

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: (failureCount, error) =>
          failureCount < MAX_RETRIES && ApiError.from(error).isRetryable,
      },
    },
  });
