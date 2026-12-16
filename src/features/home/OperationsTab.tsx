import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText, Badge } from '@/shared/ui';

import type { HomeAction } from './homeActions';
import { menuItems } from './menuItems';
import { TabHeader } from './TabHeader';

export function OperationsTab({ onOpenAction }: { onOpenAction: (action: HomeAction) => void }) {
  return (
    <View style={styles.container}>
      <TabHeader title="İşlemler" />
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {menuItems.map(({ key, title, icon: Icon, iconBackground, isNew }) => (
          <Pressable
            key={key}
            testID={`menu-${key}`}
            accessibilityRole="button"
            accessibilityLabel={title}
            onPress={() => onOpenAction({ key, title })}
            style={styles.item}
          >
            <View style={[styles.icon, { backgroundColor: iconBackground }]}>
              <Icon />
            </View>
            <AppText variant="bodyMBold" numberOfLines={1} style={styles.title}>
              {title}
            </AppText>
            {isNew && <Badge label="Yeni" tone="new" />}
            <ChevronRight style={styles.chevron} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { gap: spacing.m, padding: spacing.xl },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 56,
    paddingHorizontal: spacing.l,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  icon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.s,
  },
  title: { flex: 1 },
  chevron: { marginLeft: spacing.xs },
});
