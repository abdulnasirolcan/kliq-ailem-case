import { View } from 'react-native';

import { createStyles, radius, spacing } from '@/shared/theme';

import { AppText } from './AppText';

export function FieldLabel({ children }: { children: string }) {
  const styles = useStyles();
  return (
    <View pointerEvents="none" style={styles.label}>
      <AppText variant="bodyXSMedium" color="text" numberOfLines={1}>
        {children}
      </AppText>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  label: {
    position: 'absolute',
    left: 11,
    top: -8,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.s,
    backgroundColor: colors.surface,
  },
}));
