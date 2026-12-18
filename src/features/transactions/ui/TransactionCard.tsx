import { memo } from 'react';
import { Pressable, View } from 'react-native';

import { formatSignedCurrency } from '@/shared/lib';
import { createStyles, radius, shadows, spacing } from '@/shared/theme';
import { AppText, Badge } from '@/shared/ui';

import { getStatusLabel } from '../model/labels';
import type { Transaction } from '../model/types';
import { TransactionIcon } from './TransactionIcon';

interface TransactionCardProps {
  transaction: Transaction;
  onPress?: (transactionId: string) => void;
}

export const TransactionCard = memo(function TransactionCard({
  transaction,
  onPress,
}: TransactionCardProps) {
  const styles = useStyles();
  const { id, title, category, categoryIcon, type, status, amount, currency, formattedDate } =
    transaction;
  const formattedAmount = formatSignedCurrency(amount, currency);

  return (
    <Pressable
      testID={`transaction-${id}`}
      accessibilityRole={onPress ? 'button' : 'text'}
      disabled={!onPress}
      accessibilityLabel={`${title}, ${formattedAmount}, ${getStatusLabel(status)}`}
      onPress={() => onPress?.(id)}
      style={styles.card}
    >
      <TransactionIcon name={categoryIcon} />
      <View style={styles.content}>
        <View style={styles.row}>
          <AppText variant="bodySRegular" color="textMuted" numberOfLines={1} style={styles.grow}>
            {category}
          </AppText>
          <AppText variant="bodyXSRegular" color="textMuted">
            {formattedDate}
          </AppText>
        </View>
        <View style={styles.row}>
          <AppText variant="bodyMMedium" numberOfLines={1} style={styles.grow}>
            {title}
          </AppText>
          <AppText
            variant="bodyMMedium"
            color={type === 'EXPENSE' ? 'error' : 'text'}
            numberOfLines={1}
            style={status === 'REJECTED' && styles.rejected}
          >
            {formattedAmount}
          </AppText>
        </View>
        {status !== 'COMPLETED' && (
          <View style={styles.badge}>
            <Badge
              label={getStatusLabel(status)}
              tone={status === 'REJECTED' ? 'error' : 'neutral'}
            />
          </View>
        )}
      </View>
    </Pressable>
  );
});

const useStyles = createStyles((colors) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 80,
    padding: spacing.m,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  content: { flex: 1, gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.s,
  },
  grow: { flex: 1 },
  badge: { alignItems: 'flex-start' },
  rejected: { textDecorationLine: 'line-through' },
}));
