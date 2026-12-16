import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';

import { AppText } from './AppText';

export function FieldLabel({ children }: { children: string }) {
  return (
    <View pointerEvents="none" style={styles.label}>
      <AppText variant="bodyXSMedium" color="textDisabled" numberOfLines={1}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    position: 'absolute',
    left: 11,
    top: -8,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.s,
    backgroundColor: colors.surface,
  },
});
