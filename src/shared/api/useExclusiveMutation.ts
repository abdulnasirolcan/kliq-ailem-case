import {
  type MutateOptions,
  type MutationKey,
  onlineManager,
  useMutation,
  type UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query';
import { useRef } from 'react';

import { ApiError } from './ApiError';
import { createIdempotencyKey } from './idempotency';
import { shouldRetry } from './queryClient';
import { t } from '@/shared/i18n';

const UNCERTAIN_OUTCOME_MESSAGE = t(
  'Bağlantı sorunu nedeniyle işlemin sonucu doğrulanamadı. Tekrar denerseniz işlem ikinci kez yapılmaz.',
);

const toMutationError = (error: unknown): ApiError => {
  const apiError = ApiError.from(error);
  return apiError.isConnectionProblem
    ? new ApiError(apiError.code, UNCERTAIN_OUTCOME_MESSAGE)
    : apiError;
};

interface ExclusiveMutationOptions<TData, TVariables> extends Omit<
  UseMutationOptions<TData, Error, TVariables>,
  'mutationKey' | 'mutationFn'
> {
  mutationKey: MutationKey;
  mutationFn: (variables: TVariables, idempotencyKey: string) => Promise<TData>;
}

interface Attempt {
  fingerprint: string;
  key: string;
}

export function useExclusiveMutation<TData, TVariables>({
  mutationFn,
  onSuccess,
  onError,
  ...options
}: ExclusiveMutationOptions<TData, TVariables>) {
  const queryClient = useQueryClient();
  const attempt = useRef<Attempt | null>(null);

  const mutation = useMutation<TData, Error, TVariables>({
    networkMode: 'always',
    retry: shouldRetry,
    ...options,
    mutationFn: async (variables) => {
      if (!onlineManager.isOnline()) throw ApiError.offline();
      try {
        return await mutationFn(variables, attempt.current?.key ?? createIdempotencyKey());
      } catch (error) {
        throw toMutationError(error);
      }
    },
    onSuccess: (...args) => {
      attempt.current = null;
      return onSuccess?.(...args);
    },
    onError: (...args) => {
      if (ApiError.from(args[0]).isConnectionProblem) void queryClient.invalidateQueries();
      return onError?.(...args);
    },
  });

  const mutate = (
    variables: TVariables,
    callbacks?: MutateOptions<TData, Error, TVariables>,
  ): void => {
    if (queryClient.isMutating({ mutationKey: options.mutationKey, exact: true }) > 0) return;
    const fingerprint = JSON.stringify(variables) ?? '';
    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = { fingerprint, key: createIdempotencyKey() };
    }
    mutation.mutate(variables, callbacks);
  };

  return { mutate, isPending: mutation.isPending, variables: mutation.variables };
}
