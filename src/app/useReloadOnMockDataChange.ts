import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { onMockDataReload } from '@/mock-server';

export function useReloadOnMockDataChange() {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!__DEV__) return undefined;
    return onMockDataReload(() => void queryClient.invalidateQueries());
  }, [queryClient]);
}
