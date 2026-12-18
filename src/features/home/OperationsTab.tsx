import { Pressable, ScrollView, View } from 'react-native';

import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import { createStyles, radius, shadows, spacing, useColors } from '@/shared/theme';
import { AppText, Badge } from '@/shared/ui';

import type { HomeAction } from './homeActions';
import { getMenuItems } from './menuItems';
import { TabHeader } from './TabHeader';
import { t } from '@/shared/i18n';

export function OperationsTab({ onOpenAction }: { onOpenAction: (action: HomeAction) => void }) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <TabHeader title={t('İşlemler')} />
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {getMenuItems().map(({ key, title, icon: Icon, iconBackground, isNew }) => (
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
            {isNew && <Badge label={t('Yeni')} tone="new" />}
            <ChevronRight color={colors.text} style={styles.chevron} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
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
}));
