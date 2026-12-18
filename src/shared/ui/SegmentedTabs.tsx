import { useRef } from 'react';
import {
  type LayoutRectangle,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  View,
} from 'react-native';

import { createStyles, radius, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { haptics } from './haptics';

interface SegmentedTabsProps<Key extends string> {
  tabs: readonly { key: Key; label: string }[];
  selected: Key;
  onSelect: (key: Key) => void;
}

export function SegmentedTabs<Key extends string>({
  tabs,
  selected,
  onSelect,
}: SegmentedTabsProps<Key>) {
  const styles = useStyles();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const viewportWidth = useRef(0);
  const contentWidth = useRef(0);
  const tabLayouts = useRef(new Map<Key, LayoutRectangle>());

  const handleSelect = (key: Key) => {
    if (key !== selected) haptics.selection();
    onSelect(key);
    const layout = tabLayouts.current.get(key);
    if (!layout) return;
    const centered = layout.x + layout.width / 2 - viewportWidth.current / 2;
    const maxOffset = Math.max(0, contentWidth.current - viewportWidth.current);
    scrollRef.current?.scrollTo({ x: Math.min(Math.max(0, centered), maxOffset), animated: true });
  };

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      <ScrollView
        ref={scrollRef}
        onLayout={({ nativeEvent }) => {
          viewportWidth.current = nativeEvent.layout.width;
        }}
        onContentSizeChange={(width) => {
          contentWidth.current = width;
        }}
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {tabs.map(({ key, label }) => {
          const isSelected = key === selected;
          return (
            <Pressable
              key={key}
              testID={`tab-${key}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              onLayout={({ nativeEvent }) => tabLayouts.current.set(key, nativeEvent.layout)}
              onPress={() => handleSelect(key)}
              style={[styles.tab, isSelected && styles.selected]}
            >
              <AppText
                variant="bodySMedium"
                color={isSelected ? 'text' : 'onPrimary'}
                numberOfLines={1}
              >
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  container: {
    height: 44,
    padding: spacing.xs,
    marginHorizontal: spacing.l,
    borderRadius: radius.l,
    backgroundColor: colors.primary,
  },
  content: { flexGrow: 1 },
  tab: {
    flexGrow: 1,
    flexBasis: 'auto',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.s,
    borderRadius: radius.m,
  },
  selected: { backgroundColor: colors.surface },
}));
