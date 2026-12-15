import type { FC, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import { radius, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Card } from './Card';

interface EmptyStateProps {
  illustration: FC<SvgProps>;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  illustration: Illustration,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Card style={styles.card}>
      <Illustration />
      <View style={styles.texts}>
        <AppText variant="bodyLBold" style={styles.center}>
          {title}
        </AppText>
        <AppText variant="bodySRegular" style={styles.center}>
          {description}
        </AppText>
      </View>
      {action && <View style={styles.action}>{action}</View>}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.l,
    paddingVertical: 55,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.l,
  },
  texts: { maxWidth: 260, gap: spacing.s },
  center: { textAlign: 'center' },
  action: { alignSelf: 'stretch' },
});
