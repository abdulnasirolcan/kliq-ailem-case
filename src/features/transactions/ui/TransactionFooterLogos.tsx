import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import fastLogo from '@/shared/assets/logos/fast.png';
import kliqLogo from '@/shared/assets/logos/kliq.png';
import { lightColors, radius, spacing, useIsDarkMode } from '@/shared/theme';

export function TransactionFooterLogos({ channel }: { channel: string }) {
  const isDarkMode = useIsDarkMode();
  return (
    <View
      testID="transaction-logos"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.row, isDarkMode && styles.plate]}
    >
      <Image source={kliqLogo} style={styles.kliq} />
      {channel === 'FAST_TRANSFER' && <Image source={fastLogo} style={styles.fast} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 37,
    marginTop: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  plate: {
    height: 53,
    paddingHorizontal: spacing.l,
    borderRadius: radius.m,
    backgroundColor: lightColors.surface,
  },
  kliq: { width: 63, height: 23 },
  fast: { width: 49, height: 37 },
});
