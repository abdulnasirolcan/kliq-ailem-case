import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radius, shadows, spacing } from '@/shared/theme';

export function Card({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.card, style]} />;
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.l,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
});
