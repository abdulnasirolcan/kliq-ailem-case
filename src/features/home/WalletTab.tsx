import { setStringAsync } from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import Bell from 'lucide-react-native/icons/bell';
import Copy from 'lucide-react-native/icons/copy';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import type { LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TransactionCard } from '@/features/transactions';
import { useWallet } from '@/features/wallet';
import ArrowLongRight from '@/shared/assets/icons/arrow-long-right.svg';
import financeIcon from '@/shared/assets/icons/finance.png';
import familyBanner from '@/shared/assets/illustrations/family-banner.png';
import { formatIban, getInitials } from '@/shared/lib';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { AppText, ErrorState, showToast, Skeleton } from '@/shared/ui';

import type { HomeAction } from './homeActions';

const VISIBLE_TRANSACTIONS = 4;

const actions: { label: string; icon: LucideIcon; action: HomeAction }[] = [
  { label: 'Yükle', icon: Plus, action: { key: 'top-up', title: 'Para Yükle' } },
  { label: 'Gönder', icon: ArrowUp, action: { key: 'send', title: 'Para Gönder' } },
  { label: 'İste', icon: ArrowDown, action: { key: 'request', title: 'Para İste' } },
  { label: 'Öde', icon: Minus, action: { key: 'pay', title: 'Ödeme Yap' } },
];

interface WalletTabProps {
  onOpenAction: (action: HomeAction) => void;
  onOpenTransaction: (transactionId: string) => void;
}

export function WalletTab({ onOpenAction, onOpenTransaction }: WalletTabProps) {
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const bannerWidth = width - spacing.xl * 2;
  const gradientEnd = {
    x: (bannerWidth + BANNER_HEIGHT) / (2 * bannerWidth),
    y: (bannerWidth + BANNER_HEIGHT) / (2 * BANNER_HEIGHT),
  };
  const { data: wallet, error, isFetching, isRefetching, refetch } = useWallet();
  const [isShowingAll, setIsShowingAll] = useState(false);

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
                    label="Kliq ID"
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
              accessibilityLabel="Bildirimler"
              hitSlop={8}
              onPress={() => onOpenAction({ key: 'notifications', title: 'Bildirimler' })}
              style={styles.bell}
            >
              <Bell size={22} strokeWidth={1.5} color={colors.surface} />
            </Pressable>
            <View style={styles.avatar}>
              <AppText variant="bodySBold">{wallet ? getInitials(wallet.fullName) : ''}</AppText>
            </View>
          </View>
          <AppText variant="bodyLBold" color="surface" style={styles.balanceLabel}>
            Toplam Bakiye
          </AppText>
          <AppText
            testID="wallet-balance"
            variant="heading2"
            color="primaryGlow"
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {wallet?.formattedBalance ?? '—'}
          </AppText>
        </View>
        <View style={styles.actions}>
          {actions.map(({ label, icon: Icon, action }) => (
            <Pressable
              key={label}
              testID={`action-${label}`}
              accessibilityRole="button"
              accessibilityLabel={action.title}
              onPress={() => onOpenAction(action)}
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            >
              <Icon size={24} strokeWidth={1.75} color={colors.text} />
              <AppText variant="bodySBold" numberOfLines={1} style={styles.actionLabel}>
                {label}
              </AppText>
            </Pressable>
          ))}
        </View>
        <Pressable
          testID="family-banner"
          accessibilityRole="button"
          accessibilityLabel="Kliq Ailem, çocuğunun Kliq yolculuğu başlasın"
          onPress={() => onOpenAction({ key: 'family', title: 'Kliq Ailem' })}
          style={styles.banner}
        >
          <LinearGradient
            colors={['#19C1FA', '#8C7BFF', '#FF648C', '#FF6064']}
            locations={[0, 0.39, 0.725, 1]}
            start={{ x: 0, y: 0 }}
            end={gradientEnd}
            style={styles.gradient}
          >
            <Image source={familyBanner} style={styles.bannerImage} />
            <View style={styles.bannerTexts}>
              <View style={styles.bannerTop}>
                <View style={styles.bannerEyebrow}>
                  <Image source={financeIcon} style={styles.bannerIcon} />
                  <AppText variant="bodyXSRegular" color="surface">
                    Finans İşlemleri
                  </AppText>
                </View>
                <View style={styles.bannerArrow}>
                  <ArrowRight size={20} strokeWidth={2.5} color={colors.text} />
                </View>
              </View>
              <AppText
                variant="bodyMBold"
                color="surface"
                numberOfLines={2}
                style={styles.bannerTitle}
              >
                Çocuğunun Kliq Yolculuğu Başlasın!
              </AppText>
              <AppText
                variant="bodyXSRegular"
                color="surface"
                numberOfLines={3}
                style={styles.bannerDescription}
              >
                Harçlığını yönetmeyi ve sorumlu harcama yapmayı güvenli şekilde öğrenebilsin.
              </AppText>
            </View>
          </LinearGradient>
        </Pressable>
        <View
          style={styles.dots}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="bodyXLBold" accessibilityRole="header">
              Hesap Hareketlerim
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
                  {isShowingAll ? 'Daha Az' : 'Tümünü Gör'}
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
  const copy = async () => {
    const isCopied = await setStringAsync(value).catch(() => false);
    showToast(
      isCopied
        ? { type: 'SUCCESS', title: `${label} kopyalandı` }
        : { type: 'ERROR', title: `${label} kopyalanamadı` },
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
        color="surface"
        numberOfLines={1}
        style={styles.copyText}
      >
        {text}
      </AppText>
      <Copy size={14} strokeWidth={1.5} color={colors.surface} />
    </Pressable>
  );
}

const ACTION_OVERLAP = 36;
const BANNER_HEIGHT = 114;

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBar: { backgroundColor: colors.text },
  content: { paddingBottom: spacing.xl },
  hero: {
    paddingTop: 15,
    paddingHorizontal: spacing.l,
    paddingBottom: ACTION_OVERLAP + spacing.xl,
    backgroundColor: colors.text,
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
    borderColor: colors.surface,
    borderRadius: 16,
    backgroundColor: colors.primaryGlow,
  },
  balanceLabel: { marginTop: 35, marginBottom: spacing.m },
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
  banner: { marginTop: spacing.xl, marginHorizontal: spacing.xl },
  gradient: { minHeight: BANNER_HEIGHT, borderRadius: radius.m, overflow: 'hidden' },
  bannerImage: { position: 'absolute', left: 0, top: 0, width: 368 / 3, height: BANNER_HEIGHT },
  bannerTexts: {
    marginLeft: 380 / 3,
    paddingTop: spacing.m,
    paddingRight: spacing.m,
    paddingBottom: 10,
  },
  bannerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bannerEyebrow: { flexDirection: 'row', alignItems: 'center', gap: 7 / 3, marginLeft: -4 / 3 },
  bannerIcon: { width: 18, height: 15 },
  bannerTitle: { marginTop: 7 },
  bannerDescription: { marginTop: spacing.xs, lineHeight: 38 / 3 },
  bannerArrow: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.primaryGlow,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.s, marginTop: spacing.s },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.disabled },
  dotActive: { backgroundColor: colors.primary },
  section: { gap: spacing.l, marginTop: spacing.xl, paddingHorizontal: spacing.l },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  all: { flexDirection: 'row', alignItems: 'center', gap: 7, marginRight: 2 },
  list: { gap: spacing.m, paddingHorizontal: spacing.s },
});
