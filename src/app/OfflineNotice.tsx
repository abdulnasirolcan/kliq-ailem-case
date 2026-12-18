import { onlineManager } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createStyles, radius, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';
import { t } from '@/shared/i18n';

const RECONNECTED_VISIBLE_MS = 2_500;

type Notice = 'OFFLINE' | 'RECONNECTED' | null;

export function OfflineNotice() {
  const styles = useStyles();
  const { top } = useSafeAreaInsets();
  const [notice, setNotice] = useState<Notice>(() => (onlineManager.isOnline() ? null : 'OFFLINE'));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = onlineManager.subscribe((isOnline) => {
      clearTimeout(timer);
      if (!isOnline) {
        setNotice('OFFLINE');
        return;
      }
      setNotice((current) => (current === 'OFFLINE' ? 'RECONNECTED' : current));
      timer = setTimeout(() => setNotice(null), RECONNECTED_VISIBLE_MS);
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  if (notice === null) return null;

  const isReconnected = notice === 'RECONNECTED';

  return (
    <View
      testID={isReconnected ? 'online-notice' : 'offline-notice'}
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.container, { top }]}
    >
      <AppText
        variant="bodyXSBold"
        color="onBrand"
        style={[styles.label, isReconnected && styles.reconnected]}
      >
        {isReconnected ? t('Bağlantınız yeniden kuruldu') : t('İnternet bağlantınız yok')}
      </AppText>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  container: { position: 'absolute', alignSelf: 'center' },
  label: {
    paddingHorizontal: spacing.m,
    paddingVertical: 2,
    borderRadius: radius.s,
    overflow: 'hidden',
    backgroundColor: colors.error,
  },
  reconnected: { backgroundColor: colors.success },
}));
