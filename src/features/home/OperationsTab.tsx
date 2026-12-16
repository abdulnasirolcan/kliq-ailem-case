import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText, Badge } from '@/shared/ui';

import { FAMILY_MENU_KEY, menuItems, SEND_MENU_KEY } from './menuItems';

interface OperationsTabProps {
  onOpenFamily: () => void;
  onSendAllowance: () => void;
  onOutOfScope: (title: string) => void;
}

export function OperationsTab({ onOpenFamily, onSendAllowance, onOutOfScope }: OperationsTabProps) {
  const { top } = useSafeAreaInsets();

  const handlePress = (key: string, title: string) => {
    if (key === FAMILY_MENU_KEY) onOpenFamily();
    else if (key === SEND_MENU_KEY) onSendAllowance();
    else onOutOfScope(title);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: top + spacing.l }]}>
        <AppText variant="heading4" color="surface" accessibilityRole="header">
          İşlemler
        </AppText>
      </View>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {menuItems.map(({ key, title, icon: Icon, iconBackground, isNew }) => (
          <Pressable
            key={key}
            testID={`menu-${key}`}
            accessibilityRole="button"
            accessibilityLabel={title}
            onPress={() => handlePress(key, title)}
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
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.l,
    backgroundColor: colors.text,
  },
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
