import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import CalendarIcon from 'lucide-react-native/icons/calendar';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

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
        onChange: (event, date) => {
          if (event.type === 'set' && date) onChange(toDayKey(date));
        },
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
        <CalendarIcon size={18} strokeWidth={1.5} color={colors.textMuted} />
      </Pressable>
      {draft && (
        <Modal transparent animationType="slide" onRequestClose={close}>
          <Pressable accessibilityLabel="Kapat" style={styles.backdrop} onPress={close} />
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
              onChange={(_, date) => {
                if (date) setDraft(date);
              }}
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
  box: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
  },
  filled: { borderColor: colors.textMuted },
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
