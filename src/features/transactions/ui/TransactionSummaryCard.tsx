import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatSignedCurrency } from '@/shared/lib';
import { radius, spacing, useColors } from '@/shared/theme';
import { AppText, Card } from '@/shared/ui';

import { getChannelLabel, getTypeLabel, getStatusLabel } from '../model/labels';
import type { DetailRow } from '../model/receiptRows';
import type { Transaction } from '../model/types';
import { DetailRows } from './DetailRows';
import { TransactionIcon } from './TransactionIcon';
import { t } from '@/shared/i18n';

const getRows = (transaction: Transaction): DetailRow[] => [
  [t('İşlem No'), transaction.id],
  [t('İşlem Tipi'), getTypeLabel(transaction)],
  [t('Kategori'), transaction.category],
  [t('İşlem Tarihi'), transaction.formattedDate],
  [t('Kanal'), getChannelLabel(transaction.channel)],
  [t('Durum'), getStatusLabel(transaction.status)],
  [
    t('Açıklama'),
    transaction.description ||
      (transaction.requiresParentAction && transaction.approvalNote) ||
      '-',
  ],
];

interface TransactionSummaryCardProps {
  transaction: Transaction;
  children?: ReactNode;
}

export function TransactionSummaryCard({ transaction, children }: TransactionSummaryCardProps) {
  const colors = useColors();
  return (
    <Card style={styles.card}>
      <View
        style={[
          styles.summary,
          {
            backgroundColor: transaction.type === 'EXPENSE' ? colors.errorSoft : colors.successSoft,
          },
        ]}
      >
        <TransactionIcon name={transaction.categoryIcon} background="surface" />
        <View style={styles.summaryTexts}>
          <AppText variant="bodyLBold" numberOfLines={2}>
            {transaction.title}
          </AppText>
          <AppText variant="bodyMMedium" color="textMuted" numberOfLines={1}>
            {transaction.category}
          </AppText>
        </View>
      </View>
      <DetailRows
        rows={getRows(transaction)}
        totalLabel={t('Tutar')}
        total={formatSignedCurrency(transaction.amount, transaction.currency)}
      />
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xl,
    marginTop: -spacing.s,
    padding: spacing.xl,
    borderRadius: radius.s * 2,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    padding: spacing.m,
    borderRadius: radius.m,
  },
  summaryTexts: { flex: 1, gap: spacing.xs },
});
