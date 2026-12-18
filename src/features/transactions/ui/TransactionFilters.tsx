import Settings2 from 'lucide-react-native/icons/settings-2';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { createStyles, radius, spacing, useColors } from '@/shared/theme';
import { AppText, DateField, SearchField } from '@/shared/ui';

import { ALL_DATES, type DateRange } from '../model/filterTransactions';
import { t } from '@/shared/i18n';

interface TransactionFiltersProps {
  search: string;
  range: DateRange;
  latestDay?: string;
  onSearch: (text: string) => void;
  onChangeRange: (range: DateRange) => void;
}

export function TransactionFilters({
  search,
  range,
  latestDay,
  onSearch,
  onChangeRange,
}: TransactionFiltersProps) {
  const styles = useStyles();
  const colors = useColors();
  const [isExpanded, setIsExpanded] = useState(true);
  const hasRange = range.from !== null || range.to !== null;

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <SearchField
          testID="search-transactions"
          placeholder={t('İşlem ara')}
          value={search}
          onChange={onSearch}
        />
        <Pressable
          testID="toggle-filters"
          accessibilityRole="button"
          accessibilityLabel={t('Tarih filtresi')}
          accessibilityState={{ expanded: isExpanded }}
          onPress={() => setIsExpanded((current) => !current)}
          style={[styles.toggle, hasRange && styles.activeToggle]}
        >
          <Settings2 size={22} strokeWidth={1.5} color={hasRange ? colors.onBrand : colors.info} />
        </Pressable>
      </View>
      {isExpanded && (
        <View style={styles.fields}>
          <DateField
            testID="date-from"
            label={t('Başlangıç Tarihi')}
            value={range.from}
            initialDay={range.to ?? latestDay}
            maxDay={range.to}
            onChange={(from) => onChangeRange({ ...range, from })}
          />
          <DateField
            testID="date-to"
            label={t('Bitiş Tarihi')}
            value={range.to}
            initialDay={latestDay}
            minDay={range.from}
            onChange={(to) => onChangeRange({ ...range, to })}
          />
        </View>
      )}
      {hasRange && (
        <Pressable
          testID="clear-dates"
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => onChangeRange(ALL_DATES)}
          style={styles.clear}
        >
          <AppText variant="bodySSemiBold" color="info">
            {t('Tarihleri Temizle')}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  container: { gap: spacing.l },
  searchRow: { flexDirection: 'row', gap: spacing.s },
  toggle: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.info,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
  },
  activeToggle: { backgroundColor: colors.info },
  fields: { flexDirection: 'row', gap: 13 },
  clear: { alignSelf: 'flex-end' },
}));
