import { View } from 'react-native';

import { formatCurrency, formatIban } from '@/shared/lib';
import { createStyles, radius, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

import type { ChildAccount } from '../model/types';
import { t } from '@/shared/i18n';

export function ChildAccountDetails({ account }: { account: ChildAccount }) {
  const styles = useStyles();
  const rows = [
    [t('Kullanılabilir Bakiye'), formatCurrency(account.availableBalance, account.currency)],
    [t('Bloke Tutar'), formatCurrency(account.blockedAmount, account.currency)],
    [t('Şube'), account.branchName],
    [t('Hesap No'), account.accountNumber],
    [
      t('Kart No'),
      account.card.cardStatus === 'CANCELLED'
        ? `${account.card.maskedCardNumber} (${t('İptal')})`
        : account.card.maskedCardNumber,
    ],
    [t('Günlük Kart Limiti'), formatCurrency(account.card.dailyLimit, account.currency)],
  ] as const;

  return (
    <View style={styles.container}>
      <View style={styles.ibanBox}>
        <AppText variant="bodyLBold" numberOfLines={1} adjustsFontSizeToFit>
          {formatIban(account.iban)}
        </AppText>
        <AppText variant="bodyMMedium" color="textMuted" numberOfLines={1}>
          Bakiye:{' '}
          <AppText variant="bodyMBold" color="textMuted">
            {formatCurrency(account.balance, account.currency)}
          </AppText>
        </AppText>
      </View>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.row}>
          <AppText variant="bodySRegular">{label}</AppText>
          <AppText variant="bodySSemiBold" numberOfLines={1} style={styles.value}>
            {value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  container: { gap: spacing.m },
  ibanBox: {
    gap: spacing.xs,
    padding: spacing.m,
    borderRadius: radius.s * 2,
    backgroundColor: colors.successSoft,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.m },
  value: { flex: 1, textAlign: 'right' },
}));
