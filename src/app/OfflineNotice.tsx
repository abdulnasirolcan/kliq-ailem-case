import { useNetworkState } from 'expo-network';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

export function OfflineNotice() {
  const { isConnected } = useNetworkState();
  const { top } = useSafeAreaInsets();

  if (isConnected !== false) return null;

  return (
    <View
      testID="offline-notice"
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.container, { top }]}
    >
      <AppText variant="bodyXSBold" color="surface" style={styles.label}>
        İnternet bağlantınız yok
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', alignSelf: 'center' },
  label: {
    paddingHorizontal: spacing.m,
    paddingVertical: 2,
    borderRadius: radius.s,
    overflow: 'hidden',
    backgroundColor: colors.error,
  },
});
