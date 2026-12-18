import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import CheckCircle from '@/shared/assets/icons/check-circle.svg';
import CloseSquare from '@/shared/assets/icons/close-square.svg';
import { createStyles, radius, spacing, useColors } from '@/shared/theme';

import { AppText } from './AppText';
import { haptics } from './haptics';
import { t } from '@/shared/i18n';

interface ToastContent {
  type: 'SUCCESS' | 'ERROR' | 'INFO';
  title: string;
  message?: string;
}

const VISIBLE_MS = 4000;

const useToastStore = create<{ current: (ToastContent & { id: number }) | null }>(() => ({
  current: null,
}));

let nextId = 0;

export const showToast = (content: ToastContent) => {
  if (content.type === 'SUCCESS') haptics.success();
  if (content.type === 'ERROR') haptics.error();
  useToastStore.setState({ current: { ...content, id: ++nextId } });
};

export const hideToast = () => useToastStore.setState({ current: null });

export function ToastHost() {
  const styles = useStyles();
  const colors = useColors();
  const toast = useToastStore((state) => state.current);
  const { top } = useSafeAreaInsets();
  const id = toast?.id;

  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(hideToast, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [id]);

  if (!toast) return null;

  const tone = toast.type === 'ERROR' ? 'text' : 'onPrimary';

  return (
    <Animated.View
      key={toast.id}
      testID="toast"
      entering={FadeInUp}
      exiting={FadeOutUp}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.toast, styles[toast.type], { top: top + spacing.l }]}
    >
      {toast.type === 'SUCCESS' && <CheckCircle color={colors[tone]} />}
      <View style={styles.texts}>
        <AppText variant="bodyMBold" color={tone}>
          {toast.title}
        </AppText>
        {toast.message && (
          <AppText variant="bodySRegular" color={tone}>
            {toast.message}
          </AppText>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Bildirimi kapat')}
        hitSlop={12}
        onPress={hideToast}
      >
        <CloseSquare color={colors[tone]} />
      </Pressable>
    </Animated.View>
  );
}

const useStyles = createStyles((colors) => ({
  toast: {
    position: 'absolute',
    left: spacing.l,
    right: spacing.l,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    padding: spacing.m,
    borderRadius: radius.s * 2,
  },
  SUCCESS: { backgroundColor: colors.primaryGlow },
  ERROR: { backgroundColor: colors.errorToast },
  INFO: { backgroundColor: colors.badge },
  texts: { flex: 1 },
}));
