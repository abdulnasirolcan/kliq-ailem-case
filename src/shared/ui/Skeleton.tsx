import { useEffect } from 'react';
import { type DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { createStyles, radius } from '@/shared/theme';
import { t } from '@/shared/i18n';

interface SkeletonProps {
  height: number;
  width?: DimensionValue;
}

export function Skeleton({ height, width = '100%' }: SkeletonProps) {
  const styles = useStyles();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.set(withRepeat(withTiming(0.4, { duration: 700 }), -1, true));
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      accessibilityLabel={t('Yükleniyor')}
      style={[styles.base, { height, width }, animatedStyle]}
    />
  );
}

const useStyles = createStyles((colors) => ({
  base: { backgroundColor: colors.disabled, borderRadius: radius.m },
}));
