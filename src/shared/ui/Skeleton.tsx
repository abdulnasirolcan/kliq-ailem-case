import { useEffect } from 'react';
import { StyleSheet, type DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, radius } from '@/shared/theme';

interface SkeletonProps {
  height: number;
  width?: DimensionValue;
}

export function Skeleton({ height, width = '100%' }: SkeletonProps) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.set(withRepeat(withTiming(0.4, { duration: 700 }), -1, true));
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      accessibilityLabel="Yükleniyor"
      style={[styles.base, { height, width }, animatedStyle]}
    />
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.disabled, borderRadius: radius.m },
});
