import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

import { ScreenHeader } from './ScreenHeader';

interface ScreenProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

const FOOTER_FADE = 42;
const FOOTER_HEIGHT = FOOTER_FADE + 53;

export function Screen({ title, children, footer }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, spacing.l);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title={title} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottom + (footer ? FOOTER_HEIGHT : spacing.xl) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {footer && (
        <LinearGradient
          pointerEvents="box-none"
          colors={['#F9F8FF00', '#F9F8FFA3', colors.background]}
          locations={[0.07, 0.27, 0.66]}
          style={[styles.footer, { paddingBottom: bottom }]}
        >
          {footer}
        </LinearGradient>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: FOOTER_FADE,
    paddingHorizontal: spacing.xl,
  },
});
