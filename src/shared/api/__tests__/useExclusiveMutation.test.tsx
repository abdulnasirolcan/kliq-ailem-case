import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { ApiError } from '../ApiError';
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

const renderMutation = async (send: (id: string, key: string) => Promise<string>) => {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { gcTime: Infinity } } });
  const { result } = await renderHook(
    () => useExclusiveMutation({ mutationKey: ['send'], mutationFn: send, retryDelay: 0 }),
    {
      wrapper: ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    },
  );
  return { result, settled: () => waitFor(() => expect(queryClient.isMutating()).toBe(0)) };
};

it('bağlantı hatasında aynı anahtarla yeniden dener, iş kuralı hatasında denemez', async () => {
  const send = jest
    .fn<Promise<string>, [string, string]>()
    .mockRejectedValueOnce(new Error('network'))
    .mockResolvedValueOnce('tamam')
    .mockRejectedValueOnce(new ApiError('LIMIT', 'Limit aşıldı', 422));
  const { result, settled } = await renderMutation(send);

  await act(() => result.current.mutate('ödeme'));
  await settled();
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[0]?.[1]).toEqual(expect.any(String));
  expect(send.mock.calls[0]?.[1]).toBe(send.mock.calls[1]?.[1]);

  await act(() => result.current.mutate('ödeme'));
  await settled();
  expect(send).toHaveBeenCalledTimes(3);
});

it('başarısız işlem aynı içerikle tekrarlanınca anahtarı korur, başarı ya da yeni içerik yeni anahtar alır', async () => {
  const send = jest
    .fn<Promise<string>, [string, string]>()
    .mockRejectedValueOnce(new ApiError('BUSY', 'Meşgul', 409))
    .mockResolvedValue('tamam');
  const { result, settled } = await renderMutation(send);
  const keys = () => send.mock.calls.map(([, key]) => key);

  await act(() => result.current.mutate('ödeme'));
  await settled();
  await act(() => result.current.mutate('ödeme'));
  await settled();
  await act(() => result.current.mutate('ödeme'));
  await settled();
  await act(() => result.current.mutate('başka'));
  await settled();

  const [first, retried, afterSuccess, other] = keys();
  expect(first).toEqual(expect.any(String));
  expect(retried).toBe(first);
  expect(afterSuccess).not.toBe(first);
  expect(other).not.toBe(afterSuccess);
});

it('çevrimdışıyken isteği göndermez, bağlantı koparsa sonucun belirsiz olduğunu söyler', async () => {
  const send = jest
    .fn<Promise<string>, [string, string]>()
    .mockRejectedValue(new ApiError('ERR_NETWORK', 'Sunucuya ulaşılamadı.'));
  const onError = jest.fn();
  const { result, settled } = await renderMutation(send);

  onlineManager.setOnline(false);
  try {
    await act(() => result.current.mutate('ödeme', { onError }));
    await settled();
  } finally {
    onlineManager.setOnline(true);
  }
  expect(send).not.toHaveBeenCalled();
  expect(onError.mock.calls[0]?.[0]).toMatchObject({ code: 'OFFLINE' });

  await act(() => result.current.mutate('ödeme', { onError }));
  await settled();
  expect(send).toHaveBeenCalledTimes(3);
  expect(new Set(send.mock.calls.map(([, key]) => key)).size).toBe(1);
  expect(onError.mock.calls[1]?.[0]).toMatchObject({
    code: 'ERR_NETWORK',
    message:
      'Bağlantı sorunu nedeniyle işlemin sonucu doğrulanamadı. Tekrar denerseniz işlem ikinci kez yapılmaz.',
  });
});
