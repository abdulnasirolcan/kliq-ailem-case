import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { createStyles, useColors } from '@/shared/theme';

export function LoadingOverlay({ label }: { label: string }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View
      testID="loading-overlay"
      accessible
      accessibilityViewIsModal
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityLiveRegion="assertive"
      style={styles.overlay}
    >
      <ActivityIndicator size="large" color={colors.primaryGlow} style={styles.spinner} />
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.backdrop,
  },
  spinner: { transform: [{ scale: 2 }] },
}));
