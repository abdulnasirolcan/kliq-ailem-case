import {
  type MutateOptions,
  type MutationKey,
  useMutation,
  type UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query';

interface ExclusiveMutationOptions<TData, TVariables> extends Omit<
  UseMutationOptions<TData, Error, TVariables>,
  'mutationKey'
> {
  mutationKey: MutationKey;
}

export function useExclusiveMutation<TData, TVariables>(
  options: ExclusiveMutationOptions<TData, TVariables>,
) {
  const queryClient = useQueryClient();
  const mutation = useMutation(options);

  const mutate = (
    variables: TVariables,
    callbacks?: MutateOptions<TData, Error, TVariables>,
  ): void => {
    if (queryClient.isMutating({ mutationKey: options.mutationKey, exact: true }) > 0) return;
    mutation.mutate(variables, callbacks);
  };

  return { mutate, isPending: mutation.isPending, variables: mutation.variables };
}
