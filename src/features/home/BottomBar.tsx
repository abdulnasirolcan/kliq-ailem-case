import type { FC } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import Cards from '@/shared/assets/icons/cards.svg';
import Operations from '@/shared/assets/icons/operations.svg';
import OperationsOutline from '@/shared/assets/icons/operations-outline.svg';
import Wallet from '@/shared/assets/icons/wallet.svg';
import WalletFilled from '@/shared/assets/icons/wallet-filled.svg';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText, useBottomInset } from '@/shared/ui';

export type HomeTab = 'wallet' | 'operations';

interface TabItem {
  title: string;
  icon: FC<SvgProps>;
  activeIcon?: FC<SvgProps>;
  tab?: HomeTab;
}

const tabs: TabItem[] = [
  { title: 'Hesaplarım', icon: Wallet, activeIcon: WalletFilled, tab: 'wallet' },
  { title: 'Kartlarım', icon: Cards },
  { title: 'İşlemler', icon: OperationsOutline, activeIcon: Operations, tab: 'operations' },
];

interface BottomBarProps {
  selected: HomeTab;
  onSelect: (tab: HomeTab) => void;
  onOutOfScope: (title: string) => void;
}

export function BottomBar({ selected, onSelect, onOutOfScope }: BottomBarProps) {
  const paddingBottom = useBottomInset();

  return (
    <View style={[styles.bar, { paddingBottom }]}>
      {tabs.map(({ title, icon, activeIcon, tab }) => {
        const isActive = tab === selected;
        const Icon = (isActive && activeIcon) || icon;
        return (
          <Pressable
            key={title}
            testID={tab && `home-tab-${tab}`}
            accessibilityRole="tab"
            accessibilityLabel={title}
            accessibilityState={{ selected: isActive }}
            onPress={() => (tab ? onSelect(tab) : onOutOfScope(title))}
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
        );
      })}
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
