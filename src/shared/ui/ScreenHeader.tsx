import { useNavigation } from '@react-navigation/native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import ArrowLeft from '@/shared/assets/icons/arrow-left.svg';
import { spacing, useColors } from '@/shared/theme';

import { AppText } from './AppText';
import { t } from '@/shared/i18n';

const SUBTITLE_HEIGHT = 14;

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function ScreenHeader({ title, subtitle, action }: ScreenHeaderProps) {
  const colors = useColors();
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.side}>
        {navigation.canGoBack() && (
          <Pressable
            testID="back"
            accessibilityRole="button"
            accessibilityLabel={t('Geri')}
            hitSlop={12}
            onPress={navigation.goBack}
          >
            <ArrowLeft color={colors.text} style={styles.arrow} />
          </Pressable>
        )}
      </View>
      <View style={styles.titles}>
        <AppText
          variant="heading5"
          accessibilityRole="header"
          numberOfLines={1}
          style={styles.title}
        >
          {title}
        </AppText>
        {subtitle && (
          <AppText
            variant="bodyXSRegular"
            color="textMuted"
            numberOfLines={1}
            style={[styles.title, styles.subtitle]}
          >
            {subtitle}
          </AppText>
        )}
      </View>
      <View style={styles.side}>{action}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    paddingHorizontal: spacing.l,
  },
  side: { width: 24, height: 24 },
  arrow: { transform: [{ rotate: '-90deg' }] },
  titles: { flex: 1 },
  title: { textAlign: 'center' },
  subtitle: { height: SUBTITLE_HEIGHT, marginBottom: -SUBTITLE_HEIGHT },
});
