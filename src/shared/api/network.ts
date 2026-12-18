import { onlineManager } from '@tanstack/react-query';
import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from 'expo-network';
import { useSyncExternalStore } from 'react';

const isReachable = (state: NetworkState | undefined) =>
  state?.isConnected !== false && state?.isInternetReachable !== false;

export function startNetworkSync() {
  onlineManager.setEventListener((setOnline) => {
    getNetworkStateAsync()
      .then((state) => setOnline(isReachable(state)))
      .catch(() => undefined);
    const subscription = addNetworkStateListener((state) => setOnline(isReachable(state)));
    return () => subscription.remove();
  });
}

const subscribe = (listener: () => void) => onlineManager.subscribe(listener);
const getIsOnline = () => onlineManager.isOnline();

export const useIsOnline = () => useSyncExternalStore(subscribe, getIsOnline);
