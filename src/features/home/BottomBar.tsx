import type { FC } from 'react';
import { Pressable, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import Cards from '@/shared/assets/icons/cards.svg';
import Operations from '@/shared/assets/icons/operations.svg';
import OperationsOutline from '@/shared/assets/icons/operations-outline.svg';
import Wallet from '@/shared/assets/icons/wallet.svg';
import WalletFilled from '@/shared/assets/icons/wallet-filled.svg';
import { createStyles, radius, shadows, spacing, useColors } from '@/shared/theme';
import { AppText, useBottomInset } from '@/shared/ui';
import { t } from '@/shared/i18n';

export type HomeTab = 'wallet' | 'cards' | 'operations';

interface TabItem {
  title: string;
  icon: FC<SvgProps>;
  activeIcon?: FC<SvgProps>;
  tab: HomeTab;
}

const getTabs = (): TabItem[] => [
  { title: t('Hesaplarım'), icon: Wallet, activeIcon: WalletFilled, tab: 'wallet' },
  { title: t('Kartlarım'), icon: Cards, tab: 'cards' },
  { title: t('İşlemler'), icon: OperationsOutline, activeIcon: Operations, tab: 'operations' },
];

interface BottomBarProps {
  selected: HomeTab;
  onSelect: (tab: HomeTab) => void;
}

export function BottomBar({ selected, onSelect }: BottomBarProps) {
  const styles = useStyles();
  const colors = useColors();
  const paddingBottom = useBottomInset();

  return (
    <View style={[styles.bar, { paddingBottom }]}>
      {getTabs().map(({ title, icon, activeIcon, tab }) => {
        const isActive = tab === selected;
        const Icon = (isActive && activeIcon) || icon;
        return (
          <Pressable
            key={title}
            testID={`home-tab-${tab}`}
            accessibilityRole="tab"
            accessibilityLabel={title}
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(tab)}
            style={styles.tab}
          >
            <View style={styles.icon}>
              <Icon color={tab === 'wallet' ? colors.onPrimary : colors.text} />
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

const useStyles = createStyles((colors) => ({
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
}));
