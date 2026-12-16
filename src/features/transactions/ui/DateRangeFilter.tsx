import { Pressable, StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { AppText, DateField } from '@/shared/ui';

import { ALL_DATES, type DateRange } from '../model/filterTransactions';

interface DateRangeFilterProps {
  range: DateRange;
  latestDay?: string;
  onChange: (range: DateRange) => void;
}

export function DateRangeFilter({ range, latestDay, onChange }: DateRangeFilterProps) {
  const hasRange = range.from !== null || range.to !== null;

  return (
    <View style={styles.container}>
      <View style={styles.fields}>
        <DateField
          testID="date-from"
          label="Başlangıç Tarihi"
          value={range.from}
          initialDay={range.to ?? latestDay}
          maxDay={range.to}
          onChange={(from) => onChange({ ...range, from })}
        />
        <DateField
          testID="date-to"
          label="Bitiş Tarihi"
          value={range.to}
          initialDay={latestDay}
          minDay={range.from}
          onChange={(to) => onChange({ ...range, to })}
        />
      </View>
      {hasRange && (
        <Pressable
          testID="clear-dates"
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => onChange(ALL_DATES)}
          style={styles.clear}
        >
          <AppText variant="bodySSemiBold" color="info">
            Tarihleri Temizle
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.m, paddingTop: spacing.s },
  fields: { flexDirection: 'row', gap: 13 },
  clear: { alignSelf: 'flex-end' },
});
