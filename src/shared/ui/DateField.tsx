import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import ChevronRight from '@/shared/assets/icons/chevron-right.svg';
import { formatDay, parseDay, toDayKey } from '@/shared/lib';
import { colors, radius, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { FieldLabel } from './FieldLabel';
import { useBottomInset } from './Screen';

interface DateFieldProps {
  label: string;
  value: string | null;
  onChange: (day: string) => void;
  initialDay?: string;
  minDay?: string | null;
  maxDay?: string | null;
  testID?: string;
}

const toDate = (day?: string | null) => (day ? parseDay(day) : undefined);

export function DateField({
  label,
  value,
  onChange,
  initialDay,
  minDay,
  maxDay,
  testID,
}: DateFieldProps) {
  const [draft, setDraft] = useState<Date | null>(null);
  const bottom = useBottomInset();
  const limits = { minimumDate: toDate(minDay), maximumDate: toDate(maxDay) };

  const open = () => {
    const initial = toDate(value ?? initialDay) ?? new Date();
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        mode: 'date',
        value: initial,
        ...limits,
        onValueChange: (_, date) => onChange(toDayKey(date)),
      });
      return;
    }
    setDraft(initial);
  };

  const close = () => setDraft(null);

  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: value ? formatDay(value) : 'Seçilmedi' }}
        onPress={open}
        style={[styles.box, value !== null && styles.filled]}
      >
        {value && <FieldLabel>{label}</FieldLabel>}
        <AppText
          variant="bodyMMedium"
          color={value ? 'text' : 'textDisabled'}
          numberOfLines={1}
          style={styles.value}
        >
          {value ? formatDay(value) : label}
        </AppText>
        <ChevronRight width={20} height={20} style={styles.chevron} />
      </Pressable>
      {draft && (
        <Modal transparent animationType="slide" onRequestClose={close}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kapat"
            style={styles.backdrop}
            onPress={close}
          />
          <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: bottom }]}>
            <AppText variant="bodyLBold" style={styles.title}>
              {label}
            </AppText>
            <DateTimePicker
              mode="date"
              display="spinner"
              locale="tr-TR"
              themeVariant="light"
              value={draft}
              {...limits}
              onValueChange={(_, date) => setDraft(date)}
            />
            <Button
              testID="date-confirm"
              title="Tamam"
              onPress={() => {
                onChange(toDayKey(draft));
                close();
              }}
            />
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  chevron: { transform: [{ rotate: '90deg' }] },
  box: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.textDisabled,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
  },
  filled: { borderColor: colors.text },
  value: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: colors.backdrop },
  sheet: {
    gap: spacing.m,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
  },
  title: { textAlign: 'center' },
});
