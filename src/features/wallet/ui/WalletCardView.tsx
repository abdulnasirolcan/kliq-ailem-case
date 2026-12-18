import { Image } from 'expo-image';
import { View } from 'react-native';

import mastercard from '@/shared/assets/mastercard.png';
import { ApiError } from '@/shared/api';
import { formatCurrency } from '@/shared/lib';
import { createStyles, radius, spacing } from '@/shared/theme';
import { AppText, Badge, Card, showToast, Toggle } from '@/shared/ui';

import { useFreezeCard } from '../api/walletApi';
import type { WalletCard } from '../model/types';
import { t } from '@/shared/i18n';

export function WalletCardView({ card }: { card: WalletCard }) {
  const styles = useStyles();
  const { id, name, kind, maskedNumber, expiry, dailyLimit, isFrozen } = card;
  const freezeCard = useFreezeCard();

  const toggle = () =>
    freezeCard.mutate(
      { id, isFrozen: !isFrozen },
      {
        onSuccess: () =>
          showToast({
            type: 'SUCCESS',
            title: isFrozen ? t('Kart kullanıma açıldı') : t('Kart donduruldu'),
            message: name,
          }),
        onError: (cause) =>
          showToast({
            type: 'ERROR',
            title: t('Kart güncellenemedi'),
            message: ApiError.from(cause).message,
          }),
      },
    );

  return (
    <Card style={styles.card}>
      <View
        style={[styles.plastic, kind === 'VIRTUAL' && styles.virtual, isFrozen && styles.frozen]}
      >
        <View style={styles.row}>
          <AppText variant="bodyLBold" color="onBrand" numberOfLines={1} style={styles.grow}>
            {name}
          </AppText>
          {isFrozen && <Badge label={t('Donduruldu')} tone="neutral" />}
        </View>
        <AppText variant="heading6" color="onBrand" numberOfLines={1} adjustsFontSizeToFit>
          {maskedNumber}
        </AppText>
        <View style={styles.row}>
          <AppText variant="bodySMedium" color="onBrand" style={styles.grow}>
            Son kullanma {expiry}
          </AppText>
          <Image source={mastercard} style={styles.logo} />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.texts}>
          <AppText variant="bodyMSemiBold">{t('Kullanıma Aç / Geçici Dondur')}</AppText>
          <AppText variant="bodyXSRegular" color="textMuted">
            {t('Günlük limit {{amount}}', { amount: formatCurrency(dailyLimit) })}
          </AppText>
        </View>
        <Toggle
          testID={`freeze-${id}`}
          accessibilityLabel={t('{{name}} kullanıma açık', { name })}
          value={!isFrozen}
          disabled={freezeCard.isPending}
          onPress={toggle}
        />
      </View>
    </Card>
  );
}

const useStyles = createStyles((colors) => ({
  card: { gap: spacing.l },
  plastic: {
    height: 168,
    justifyContent: 'space-between',
    padding: spacing.l,
    borderRadius: radius.l,
    backgroundColor: colors.brand,
  },
  virtual: { backgroundColor: colors.info },
  frozen: { backgroundColor: colors.textDisabled },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
  grow: { flex: 1 },
  texts: { flex: 1, gap: spacing.xs },
  logo: { width: 43, height: 24 },
}));
