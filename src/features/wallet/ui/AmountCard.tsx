import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { formatCurrency } from '@/shared/lib';
import { createStyles, radius, spacing } from '@/shared/theme';
import { AmountField, AppText, Card, haptics } from '@/shared/ui';

interface AmountCardProps {
  testID: string;
  label: string;
  value: number;
  onChange: (amount: number) => void;
  quickAmounts: number[];
  error: string | null;
  hint: string;
  children?: ReactNode;
}

export function AmountCard({
  testID,
  label,
  value,
  onChange,
  quickAmounts,
  error,
  hint,
  children,
}: AmountCardProps) {
  const styles = useStyles();
  return (
    <Card style={styles.card}>
      <AmountField
        testID={testID}
        label={label}
        value={value}
        onChange={onChange}
        error={value > 0 ? error : null}
      />
      <View style={styles.quickAmounts}>
        {quickAmounts.map((quickAmount) => (
          <Pressable
            key={quickAmount}
            testID={`amount-${quickAmount}`}
            accessibilityRole="button"
            accessibilityLabel={formatCurrency(quickAmount)}
            onPress={() => {
              haptics.selection();
              onChange(quickAmount);
            }}
            style={[styles.quickAmount, value === quickAmount && styles.selected]}
          >
            <AppText variant="bodySSemiBold" numberOfLines={1} style={styles.quickAmountText}>
              {quickAmount} TL
            </AppText>
          </Pressable>
        ))}
      </View>
      {children}
      <AppText variant="bodySRegular" color="textMuted">
        {hint}
      </AppText>
    </Card>
  );
}

const useStyles = createStyles((colors) => ({
  card: { gap: spacing.l, paddingTop: spacing.xl },
  quickAmounts: { flexDirection: 'row', gap: spacing.s },
  quickAmount: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.disabled,
    borderRadius: radius.m,
  },
  quickAmountText: { alignSelf: 'stretch', textAlign: 'center' },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
}));
