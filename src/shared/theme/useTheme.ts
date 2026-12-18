import { StyleSheet, useColorScheme } from 'react-native';

import { darkColors, lightColors, type Palette } from './colors';

type StyleInput = Parameters<typeof StyleSheet.create>[0];

export const useIsDarkMode = () => useColorScheme() === 'dark';

export const useColors = (): Palette => (useIsDarkMode() ? darkColors : lightColors);

export function createStyles<S extends StyleInput>(factory: (colors: Palette) => S & StyleInput) {
  const cache = new Map<Palette, Readonly<S>>();
  return function useStyles(): Readonly<S> {
    const colors = useColors();
    const cached = cache.get(colors);
    if (cached) return cached;
    const styles = StyleSheet.create(factory(colors));
    cache.set(colors, styles);
    return styles;
  };
}
