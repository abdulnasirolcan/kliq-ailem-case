import LottieView from 'lottie-react-native';
import { StyleSheet, View } from 'react-native';

import loadingAnimation from '@/shared/assets/animations/loading.json';
import { createStyles } from '@/shared/theme';

export function LoadingOverlay({ label }: { label: string }) {
  const styles = useStyles();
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
      <LottieView
        testID="loading-animation"
        source={loadingAnimation}
        autoPlay
        loop
        resizeMode="contain"
        style={styles.animation}
      />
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
  animation: { width: 120, height: 120 },
}));
