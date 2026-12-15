import { type ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

interface CollapsibleProps {
  expanded: boolean;
  children: ReactNode;
}

export function Collapsible({ expanded, children }: CollapsibleProps) {
  const [contentHeight, setContentHeight] = useState(0);

  const animatedStyle = useAnimatedStyle(() => ({
    height: withTiming(expanded ? contentHeight : 0, { duration: 240 }),
  }));

  return (
    <Animated.View
      style={[styles.container, animatedStyle]}
      pointerEvents={expanded ? 'auto' : 'none'}
      accessibilityElementsHidden={!expanded}
      importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
    >
      <View
        style={styles.content}
        onLayout={({ nativeEvent }) => setContentHeight(nativeEvent.layout.height)}
      >
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden' },
  content: { position: 'absolute', left: 0, right: 0, top: 0 },
});
