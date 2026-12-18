import Bell from 'lucide-react-native/icons/bell';
import Copy from 'lucide-react-native/icons/copy';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import Minus from 'lucide-react-native/icons/minus';
import Settings from 'lucide-react-native/icons/settings';
import Plus from 'lucide-react-native/icons/plus';
import type { LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TransactionCard } from '@/features/transactions';
import { useWallet } from '@/features/wallet';
import ArrowLongRight from '@/shared/assets/icons/arrow-long-right.svg';
import { formatCurrency, formatIban, getInitials, maskCurrency } from '@/shared/lib';
import { createStyles, radius, shadows, spacing, useColors } from '@/shared/theme';
import { AppText, ErrorState, showToast, Skeleton } from '@/shared/ui';
import { copySensitiveText } from '@/shared/security';
import { useSettings } from '@/shared/settings';

import { useBalanceVisibility } from './balanceVisibilityStore';
import { HomeBanner } from './HomeBanner';
import type { HomeAction } from './homeActions';
import { t } from '@/shared/i18n';

const VISIBLE_TRANSACTIONS = 4;

const getActions = (): { label: string; icon: LucideIcon; action: HomeAction }[] => [
  { label: t('Yükle'), icon: Plus, action: { key: 'top-up', title: t('Para Yükle') } },
  { label: t('Gönder'), icon: ArrowUp, action: { key: 'send', title: t('Para Gönder') } },
  { label: t('İste'), icon: ArrowDown, action: { key: 'request', title: t('Para İste') } },
  { label: t('Öde'), icon: Minus, action: { key: 'pay', title: t('Ödeme Yap') } },
];

interface WalletTabProps {
  onOpenAction: (action: HomeAction) => void;
  onOpenTransaction: (transactionId: string) => void;
}

export function WalletTab({ onOpenAction, onOpenTransaction }: WalletTabProps) {
  const styles = useStyles();
  const colors = useColors();
  const { top } = useSafeAreaInsets();
  const { data: wallet, error, isFetching, isRefetching, refetch } = useWallet();
  const [isShowingAll, setIsShowingAll] = useState(false);
  const isBalanceHidden = useBalanceVisibility((state) => state.isHidden);
  const toggleBalance = useBalanceVisibility((state) => state.toggle);
  const openSettings = useSettings((state) => state.openSheet);

  const transactions = isShowingAll
    ? wallet?.transactions
    : wallet?.transactions.slice(0, VISIBLE_TRANSACTIONS);
  const canExpand = (wallet?.transactions.length ?? 0) > VISIBLE_TRANSACTIONS;

  return (
    <View style={styles.container}>
      <View style={[styles.statusBar, { height: top }]} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.hero}>
          <View style={styles.identity}>
            <View style={styles.numbers}>
              {wallet ? (
                <>
                  <CopyRow
                    label={t('Kliq ID')}
                    text={`Kliq ID: ${wallet.kliqId}`}
                    value={wallet.kliqId}
                  />
                  <CopyRow
                    label="IBAN"
                    text={formatIban(wallet.iban)}
                    value={wallet.iban}
                    isSmall
                  />
                </>
              ) : (
                <View style={styles.numbersPlaceholder} />
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('Bildirimler')}
              hitSlop={8}
              onPress={() => onOpenAction({ key: 'notifications', title: t('Bildirimler') })}
              style={styles.bell}
            >
              <Bell size={22} strokeWidth={1.5} color={colors.onBrand} />
            </Pressable>
            <Pressable
              testID="open-settings"
              accessibilityRole="button"
              accessibilityLabel={t('Ayarlar')}
              hitSlop={8}
              onPress={openSettings}
              style={styles.bell}
            >
              <Settings size={22} strokeWidth={1.5} color={colors.onBrand} />
            </Pressable>
            <View style={styles.avatar}>
              <AppText variant="bodySBold" color="onPrimary">
                {wallet ? getInitials(wallet.fullName) : ''}
              </AppText>
            </View>
          </View>
          <View style={styles.balanceLabel}>
            <AppText variant="bodyLBold" color="onBrand">
              {t('Toplam Bakiye')}
            </AppText>
            <Pressable
              testID="toggle-balance"
              accessibilityRole="button"
              accessibilityLabel={isBalanceHidden ? t('Bakiyeyi göster') : t('Bakiyeyi gizle')}
              hitSlop={12}
              onPress={toggleBalance}
            >
              {isBalanceHidden ? (
                <EyeOff size={20} strokeWidth={1.5} color={colors.onBrand} />
              ) : (
                <Eye size={20} strokeWidth={1.5} color={colors.onBrand} />
              )}
            </Pressable>
          </View>
          <AppText
            testID="wallet-balance"
            variant="heading2"
            color="primaryGlow"
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLabel={isBalanceHidden ? t('Bakiye gizli') : undefined}
          >
            {isBalanceHidden
              ? maskCurrency(wallet?.currency)
              : wallet
                ? formatCurrency(wallet.balance, wallet.currency)
                : '—'}
          </AppText>
        </View>
        <View style={styles.actions}>
          {getActions().map(({ label, icon: Icon, action }) => (
            <Pressable
              key={label}
              testID={`action-${label}`}
              accessibilityRole="button"
              accessibilityLabel={action.title}
              onPress={() => onOpenAction(action)}
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            >
              <Icon size={24} strokeWidth={1.75} color={colors.onPrimary} />
              <AppText
                variant="bodySBold"
                color="onPrimary"
                numberOfLines={1}
                style={styles.actionLabel}
              >
                {label}
              </AppText>
            </Pressable>
          ))}
        </View>
        <HomeBanner onOpen={() => onOpenAction({ key: 'family', title: t('Kliq Ailem') })} />
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="bodyXLBold" accessibilityRole="header">
              {t('Hesap Hareketlerim')}
            </AppText>
            {canExpand && (
              <Pressable
                testID="wallet-toggle-all"
                accessibilityRole="button"
                hitSlop={12}
                onPress={() => setIsShowingAll((current) => !current)}
                style={styles.all}
              >
                <AppText variant="bodySBold" color="info">
                  {isShowingAll ? t('Daha Az') : t('Tümünü Gör')}
                </AppText>
                <ArrowLongRight width={20} height={14} />
              </Pressable>
            )}
          </View>
          <View style={styles.list}>
            {transactions ? (
              transactions.map((transaction) => (
                <TransactionCard
                  key={transaction.id}
                  transaction={transaction}
                  onPress={onOpenTransaction}
                />
              ))
            ) : error ? (
              <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
            ) : (
              <>
                <Skeleton height={80} />
                <Skeleton height={80} />
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

interface CopyRowProps {
  label: string;
  text: string;
  value: string;
  isSmall?: boolean;
}

function CopyRow({ label, text, value, isSmall = false }: CopyRowProps) {
  const styles = useStyles();
  const colors = useColors();
  const copy = async () => {
    const isCopied = await copySensitiveText(value);
    showToast(
      isCopied
        ? { type: 'SUCCESS', title: t('{{label}} kopyalandı', { label }) }
        : { type: 'ERROR', title: t('{{label}} kopyalanamadı', { label }) },
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} kopyala`}
      hitSlop={4}
      onPress={() => void copy()}
      style={styles.copyRow}
    >
      <AppText
        variant={isSmall ? 'bodySSemiBold' : 'bodyMSemiBold'}
        color="onBrand"
        numberOfLines={1}
        style={styles.copyText}
      >
        {text}
      </AppText>
      <Copy size={14} strokeWidth={1.5} color={colors.onBrand} />
    </Pressable>
  );
}

const ACTION_OVERLAP = 36;

const useStyles = createStyles((colors) => ({
  container: { flex: 1 },
  statusBar: { backgroundColor: colors.brand },
  content: { paddingBottom: spacing.xl },
  hero: {
    paddingTop: 15,
    paddingHorizontal: spacing.l,
    paddingBottom: ACTION_OVERLAP + spacing.xl,
    backgroundColor: colors.brand,
  },
  identity: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.l },
  numbers: { flex: 1, gap: 10 },
  numbersPlaceholder: { height: 41 },
  copyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  copyText: { flexShrink: 1 },
  bell: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  avatar: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.onBrand,
    borderRadius: 16,
    backgroundColor: colors.primaryGlow,
  },
  balanceLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginTop: 35,
    marginBottom: spacing.m,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -ACTION_OVERLAP,
    paddingHorizontal: 29,
  },
  action: {
    width: 64,
    height: 64,
    alignItems: 'center',
    paddingTop: spacing.m,
    borderRadius: radius.m,
    backgroundColor: colors.primaryGlow,
    ...shadows.card,
  },
  actionLabel: { marginTop: 5 },
  pressed: { opacity: 0.8 },
  section: { gap: spacing.l, marginTop: spacing.xl, paddingHorizontal: spacing.l },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  all: { flexDirection: 'row', alignItems: 'center', gap: 7, marginRight: 2 },
  list: { gap: spacing.m, paddingHorizontal: spacing.s },
}));
