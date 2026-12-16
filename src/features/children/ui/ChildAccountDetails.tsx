import { StyleSheet, View } from 'react-native';

import { formatCurrency } from '@/shared/lib';
import { colors, radius, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

import { formatIban } from '../model/formatIban';
import type { ChildAccount } from '../model/types';

export function ChildAccountDetails({ account }: { account: ChildAccount }) {
  const rows = [
    ['Kullanılabilir Bakiye', formatCurrency(account.availableBalance)],
    ['Bloke Tutar', formatCurrency(account.blockedAmount)],
    ['Şube', account.branchName],
    ['Hesap No', account.accountNumber],
    [
      'Kart No',
      account.card.cardStatus === 'CANCELLED'
        ? `${account.card.maskedCardNumber} (İptal)`
        : account.card.maskedCardNumber,
    ],
    ['Günlük Kart Limiti', formatCurrency(account.card.dailyLimit)],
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
            {account.formattedBalance}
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

const styles = StyleSheet.create({
  container: { gap: spacing.m },
  ibanBox: {
    gap: spacing.xs,
    padding: spacing.m,
    borderRadius: radius.s * 2,
    backgroundColor: colors.successSoft,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.m },
  value: { flex: 1, textAlign: 'right' },
});
