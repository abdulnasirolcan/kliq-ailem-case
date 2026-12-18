import { View } from 'react-native';

import { formatCurrency } from '@/shared/lib';
import { createStyles, radius, shadows, spacing } from '@/shared/theme';
import { AppText, Button, useBottomInset } from '@/shared/ui';

import type { TransactionSummary } from '../model/types';
import { t } from '@/shared/i18n';

interface SummaryBarProps {
  summary: TransactionSummary;
  onApproveAll: () => void;
}

export function SummaryBar({ summary, onApproveAll }: SummaryBarProps) {
  const styles = useStyles();
  const paddingBottom = useBottomInset();
  const {
    periodLabel,
    totalIncome,
    totalExpense,
    pendingApprovalCount,
    pendingApprovalTotal,
    currency,
  } = summary;

  return (
    <View testID="summary-bar" style={[styles.bar, { paddingBottom }]}>
      <View style={styles.row}>
        <AppText variant="bodySBold">{periodLabel}</AppText>
        <AppText
          variant="bodySMedium"
          color="textMuted"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.totals}
        >
          {t('Gelen {{income}} · Harcama {{expense}}', {
            income: formatCurrency(totalIncome, currency),
            expense: formatCurrency(totalExpense, currency),
          })}
        </AppText>
      </View>
      {pendingApprovalCount > 0 && (
        <View style={styles.row}>
          <View style={styles.pending}>
            <AppText variant="bodySRegular" color="textMuted" numberOfLines={2}>
              {t('{{count}} işlem onay bekliyor', { count: pendingApprovalCount })}
            </AppText>
            <AppText variant="bodyLBold" numberOfLines={1} adjustsFontSizeToFit>
              {formatCurrency(pendingApprovalTotal, currency)}
            </AppText>
          </View>
          <Button
            testID="approve-all"
            title={t('Tümünü Onayla')}
            size="medium"
            onPress={onApproveAll}
          />
        </View>
      )}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  bar: {
    gap: spacing.m,
    paddingTop: spacing.l,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: radius.m,
    borderTopRightRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.bottomBar,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.m,
  },
  totals: { flex: 1, textAlign: 'right' },
  pending: { flex: 1, gap: spacing.xs },
}));
