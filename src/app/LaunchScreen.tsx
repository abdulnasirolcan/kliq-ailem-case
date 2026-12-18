import { isRunningInExpoGo } from 'expo';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef } from 'react';
import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { createStyles, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

import splashLogo from '../../assets/splash-icon.png';
import { t } from '@/shared/i18n';

const LOGO_SIZE = 160;
const HANDOFF_MS = 200;
const INTRO_MS = 450;
const HOLD_MS = 350;
const OUTRO_MS = 300;
const IMAGE_WAIT_MS = 500;

export function LaunchScreen({ onFinish }: { onFinish: () => void }) {
  const styles = useStyles();
  const intro = useSharedValue(0);
  const outro = useSharedValue(0);
  const hasStarted = useRef(false);

  const start = useCallback(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    if (!isRunningInExpoGo()) SplashScreen.setOptions({ fade: false, duration: 0 });
    void SplashScreen.hideAsync();
    intro.set(
      withDelay(
        HANDOFF_MS,
        withTiming(1, { duration: INTRO_MS, easing: Easing.out(Easing.cubic) }),
      ),
    );
    outro.set(
      withDelay(
        HANDOFF_MS + INTRO_MS + HOLD_MS,
        withTiming(1, { duration: OUTRO_MS, easing: Easing.in(Easing.quad) }, (finished) => {
          if (finished) scheduleOnRN(onFinish);
        }),
      ),
    );
  }, [intro, outro, onFinish]);

  useEffect(() => {
    const timer = setTimeout(start, IMAGE_WAIT_MS);
    return () => clearTimeout(timer);
  }, [start]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: 1 - outro.get() }));
  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -24 * intro.get() }, { scale: 1 + 0.08 * outro.get() }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: intro.get(),
    transform: [{ translateY: 12 * (1 - intro.get()) - 24 * intro.get() }],
  }));

  return (
    <Animated.View
      testID="launch-screen"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, containerStyle]}
    >
      <Animated.View style={logoStyle}>
        <Image testID="launch-logo" source={splashLogo} onLoadEnd={start} style={styles.logo} />
      </Animated.View>
      <Animated.View style={[styles.title, titleStyle]}>
        <AppText variant="heading4" color="onPrimary">
          {t('Kliq Ailem')}
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

const useStyles = createStyles((colors) => ({
  container: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryGlow,
  },
  logo: { width: LOGO_SIZE, height: LOGO_SIZE },
  title: { position: 'absolute', top: '50%', marginTop: LOGO_SIZE / 2 + spacing.m },
}));
