import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { createStyles, radius, useColors } from '@/shared/theme';
import { haptics } from './haptics';

interface ToggleProps {
  value: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
  testID?: string;
}

const THUMB_TRAVEL = 20;

export function Toggle({
  value,
  onPress,
  accessibilityLabel,
  disabled = false,
  testID,
}: ToggleProps) {
  const styles = useStyles();
  const colors = useColors();
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.set(withTiming(value ? 1 : 0, { duration: 180 }));
  }, [progress, value]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.get(),
      [0, 1],
      [colors.textDisabled, colors.primary],
    ),
  }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * THUMB_TRAVEL }],
  }));

  return (
    <Pressable
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={10}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={disabled && styles.disabled}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.thumb, thumbStyle]} />
      </Animated.View>
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
  track: { width: 44, height: 24, padding: 2, borderRadius: radius.pill },
  thumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.onBrand },
  disabled: { opacity: 0.5 },
}));
