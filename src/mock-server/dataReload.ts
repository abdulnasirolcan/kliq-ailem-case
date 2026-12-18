interface ReloadRegistry {
  listeners: Set<() => void>;
  isLoaded: boolean;
}

const registryKey = '__kliqMockDataReload';
const scope = globalThis as typeof globalThis & { [registryKey]?: ReloadRegistry };
const registry = (scope[registryKey] ??= { listeners: new Set(), isLoaded: false });

export const onMockDataReload = (listener: () => void): (() => void) => {
  registry.listeners.add(listener);
  return () => {
    registry.listeners.delete(listener);
  };
};

export const markMockDataLoaded = () => {
  if (registry.isLoaded) {
    setTimeout(() => registry.listeners.forEach((listener) => listener()), 0);
  }
  registry.isLoaded = true;
};
