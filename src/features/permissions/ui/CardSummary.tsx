import { Image } from 'expo-image';
import { View } from 'react-native';

import mastercard from '@/shared/assets/mastercard.png';
import { createStyles, radius, spacing } from '@/shared/theme';
import { AppText, Card } from '@/shared/ui';

import type { PermissionCardSummary } from '../model/types';
import { t } from '@/shared/i18n';

interface CardSummaryProps {
  card: PermissionCardSummary;
  isActive: boolean;
  isVirtual?: boolean;
}

const getStatus = (isCancelled: boolean, isActive: boolean) => {
  if (isCancelled) return { label: t('İptal'), color: 'error' } as const;
  return isActive
    ? ({ label: t('Aktif'), color: 'onBrand' } as const)
    : ({ label: t('Pasif'), color: 'textMuted' } as const);
};

export function CardSummary({ card, isActive, isVirtual = false }: CardSummaryProps) {
  const styles = useStyles();
  const isCancelled = card.isCancelled === true;
  const { label, color } = getStatus(isCancelled, isActive);

  return (
    <Card style={styles.card}>
      <View style={[styles.plastic, isVirtual && styles.virtualPlastic]}>
        <View style={styles.chip} />
        <Image source={mastercard} style={styles.logo} />
      </View>
      <View style={styles.texts}>
        <AppText variant="bodyLBold" numberOfLines={1}>
          {card.cardName}
        </AppText>
        <AppText variant="bodyXSMedium" numberOfLines={1}>
          {card.maskedNumber}
        </AppText>
      </View>
      <View
        style={[styles.badge, isActive && styles.activeBadge, isCancelled && styles.cancelledBadge]}
      >
        <AppText variant="bodyXSBold" color={color}>
          {label}
        </AppText>
      </View>
    </Card>
  );
}

const useStyles = createStyles((colors) => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.s, borderRadius: radius.l },
  plastic: {
    width: 28,
    height: 44,
    borderRadius: radius.s,
    backgroundColor: colors.primary,
  },
  chip: {
    position: 'absolute',
    top: 4,
    right: 9,
    width: 5,
    height: 7,
    borderRadius: 2,
    backgroundColor: colors.warningSoft,
  },
  virtualPlastic: { backgroundColor: colors.virtualCard },
  logo: { position: 'absolute', left: 2, bottom: 4, width: 14, height: 8 },
  texts: { flex: 1, alignSelf: 'flex-start', gap: spacing.s },
  badge: {
    paddingHorizontal: spacing.l,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.disabled,
  },
  activeBadge: { backgroundColor: colors.info },
  cancelledBadge: { backgroundColor: colors.errorSoft },
}));
