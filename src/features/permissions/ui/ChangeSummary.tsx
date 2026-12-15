import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

import type { PermissionChange } from '../model/permissionRules';

export function ChangeSummary({ changes }: { changes: PermissionChange[] }) {
  const groups = [
    { label: 'Açılacak', items: changes.filter(({ isEnabled }) => isEnabled) },
    { label: 'Kapanacak', items: changes.filter(({ isEnabled }) => !isEnabled) },
  ].filter(({ items }) => items.length > 0);

  return (
    <View style={styles.container}>
      {groups.map(({ label, items }) => (
        <View key={label} style={styles.group}>
          <AppText variant="bodySBold">{label}</AppText>
          {items.map(({ id, title }) => (
            <AppText key={id} variant="bodySRegular">
              • {title}
            </AppText>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    gap: spacing.m,
    padding: spacing.m,
    borderRadius: radius.m,
    backgroundColor: colors.background,
  },
  group: { gap: spacing.xs },
});
