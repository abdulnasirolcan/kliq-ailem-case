import {
  type MutateOptions,
  type MutationKey,
  useMutation,
  type UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query';
import { useRef } from 'react';

import { ApiError } from './ApiError';
import { createIdempotencyKey } from './idempotency';

const MAX_RETRIES = 2;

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
  ...options
}: ExclusiveMutationOptions<TData, TVariables>) {
  const queryClient = useQueryClient();
  const attempt = useRef<Attempt | null>(null);

  const mutation = useMutation<TData, Error, TVariables>({
    retry: (failureCount, error) => failureCount < MAX_RETRIES && ApiError.from(error).isRetryable,
    ...options,
    mutationFn: (variables) =>
      mutationFn(variables, attempt.current?.key ?? createIdempotencyKey()),
    onSuccess: (...args) => {
      attempt.current = null;
      return onSuccess?.(...args);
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
