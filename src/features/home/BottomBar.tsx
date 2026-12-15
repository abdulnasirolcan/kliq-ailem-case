import { Pressable, StyleSheet, View } from 'react-native';

import Cards from '@/shared/assets/icons/cards.svg';
import Operations from '@/shared/assets/icons/operations.svg';
import Wallet from '@/shared/assets/icons/wallet.svg';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText, useBottomInset } from '@/shared/ui';

const tabs = [
  { title: 'Hesaplarım', icon: Wallet, isActive: false },
  { title: 'Kartlarım', icon: Cards, isActive: false },
  { title: 'İşlemler', icon: Operations, isActive: true },
];

export function BottomBar({ onSelect }: { onSelect: (title: string) => void }) {
  const paddingBottom = useBottomInset();

  return (
    <View style={[styles.bar, { paddingBottom }]}>
      {tabs.map(({ title, icon: Icon, isActive }) => (
        <Pressable
          key={title}
          accessibilityRole="tab"
          accessibilityState={{ selected: isActive }}
          disabled={isActive}
          onPress={() => onSelect(title)}
          style={styles.tab}
        >
          <View style={styles.icon}>
            <Icon />
          </View>
          <AppText
            variant="bodySSemiBold"
            color={isActive ? 'primary' : 'textMuted'}
            numberOfLines={1}
          >
            {title}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.l,
    borderTopLeftRadius: radius.m,
    borderTopRightRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.bottomBar,
  },
  tab: { width: 86, height: 70, alignItems: 'center', gap: spacing.xs, paddingTop: 14 },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
});
