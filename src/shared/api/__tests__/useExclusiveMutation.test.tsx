import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { useExclusiveMutation } from '../useExclusiveMutation';

it('aynı anda gelen ikinci çağrıyı göndermez, bitince yenisine izin verir', async () => {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { gcTime: Infinity } } });
  const send = jest.fn((id: string) => Promise.resolve(id));
  const { result } = await renderHook(
    () => useExclusiveMutation({ mutationKey: ['send'], mutationFn: send }),
    {
      wrapper: ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    },
  );

  await act(() => {
    result.current.mutate('ilk');
    result.current.mutate('ikinci');
  });
  await waitFor(() => expect(queryClient.isMutating()).toBe(0));
  expect(send.mock.calls.map(([id]) => id)).toEqual(['ilk']);

  await act(() => result.current.mutate('üçüncü'));
  expect(send).toHaveBeenCalledTimes(2);
});
