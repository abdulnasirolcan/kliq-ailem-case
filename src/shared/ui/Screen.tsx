import { LinearGradient } from 'expo-linear-gradient';
import { type ReactNode, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';

import { createStyles, spacing, useColors } from '@/shared/theme';

import { ScreenHeader } from './ScreenHeader';
import { useFocusedInputScroll } from './useFocusedInputScroll';

interface ScreenProps {
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  stickyHeader?: ReactNode;
  scrollable?: boolean;
  contentTop?: number;
}

const FOOTER_FADE = 42;

export function useBottomInset() {
  const { bottom } = useSafeAreaInsets();
  const insetWithoutKeyboard = Math.min(bottom, initialWindowMetrics?.insets.bottom ?? bottom);
  return Math.max(insetWithoutKeyboard, spacing.l);
}

export function Screen({
  title,
  subtitle,
  headerAction,
  children,
  footer,
  stickyHeader,
  scrollable = true,
  contentTop = spacing.xl,
}: ScreenProps) {
  const styles = useStyles();
  const colors = useColors();
  const { top } = useSafeAreaInsets();
  const bottom = useBottomInset();
  const [footerHeight, setFooterHeight] = useState(0);
  const { scrollRef, handleScroll } = useFocusedInputScroll(
    footer ? footerHeight - FOOTER_FADE : 0,
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.container}>
      <View style={[styles.container, { paddingTop: top }]}>
        <ScreenHeader title={title} subtitle={subtitle} action={headerAction} />
        {stickyHeader && <View style={styles.stickyHeader}>{stickyHeader}</View>}
        {scrollable ? (
          <ScrollView
            contentContainerStyle={[
              styles.content,
              {
                paddingTop: contentTop,
                paddingBottom: footer ? footerHeight : bottom + spacing.xl,
              },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ref={scrollRef}
            onScroll={handleScroll}
            scrollEventThrottle={16}
          >
            {children}
          </ScrollView>
        ) : (
          children
        )}
        {footer && (
          <LinearGradient
            pointerEvents="box-none"
            onLayout={({ nativeEvent }) => setFooterHeight(nativeEvent.layout.height)}
            colors={[`${colors.background}00`, `${colors.background}A3`, colors.background]}
            locations={[0.07, 0.27, 0.66]}
            style={[styles.footer, { paddingBottom: bottom }]}
          >
            {footer}
          </LinearGradient>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const useStyles = createStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: spacing.xl },
  stickyHeader: { paddingTop: spacing.l },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: FOOTER_FADE,
    paddingHorizontal: spacing.xl,
  },
}));
