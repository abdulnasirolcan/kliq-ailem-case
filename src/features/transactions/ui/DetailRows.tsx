import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

import type { DetailRow } from '../model/receiptRows';

interface DetailRowsProps {
  rows: readonly DetailRow[];
  totalLabel: string;
  total: string;
}

export function DetailRows({ rows, totalLabel, total }: DetailRowsProps) {
  return (
    <>
      <View style={styles.rows}>
        {rows.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <AppText variant="bodyXSRegular" style={styles.label}>
              {label}
            </AppText>
            <AppText variant="bodyXSRegular">:</AppText>
            <AppText variant="bodyXSSemiBold" style={styles.value}>
              {value}
            </AppText>
          </View>
        ))}
      </View>
      <View style={[styles.row, styles.total]}>
        <AppText variant="bodySRegular" style={styles.label}>
          {totalLabel}
        </AppText>
        <AppText variant="bodySRegular">:</AppText>
        <AppText variant="heading6" numberOfLines={1} adjustsFontSizeToFit style={styles.value}>
          {total}
        </AppText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  rows: { gap: spacing.m },
  row: { flexDirection: 'row', gap: spacing.xs },
  total: { alignItems: 'center', paddingVertical: spacing.s },
  label: { width: 100 },
  value: { flex: 1, textAlign: 'right' },
});
