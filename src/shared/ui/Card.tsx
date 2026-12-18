import { View, type ViewProps } from 'react-native';

import { createStyles, radius, shadows, spacing } from '@/shared/theme';

export function Card({ style, ...props }: ViewProps) {
  const styles = useStyles();
  return <View {...props} style={[styles.card, style]} />;
}

const useStyles = createStyles((colors) => ({
  card: {
    padding: spacing.l,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
}));
