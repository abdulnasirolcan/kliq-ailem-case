import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { Image } from 'expo-image';
import { View } from 'react-native';

import turkishFlag from '@/shared/assets/flags/tr.png';
import { createStyles, radius, spacing, useColors } from '@/shared/theme';
import { AppText, FieldLabel } from '@/shared/ui';
import { t } from '@/shared/i18n';

export function CountryCodeBox({ label, isFilled }: { label: string; isFilled: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View
      accessible
      accessibilityLabel={t('{{label}}, ülke kodu +90', { label })}
      style={[styles.box, isFilled && styles.filled]}
    >
      <FieldLabel>{label}</FieldLabel>
      <Image source={turkishFlag} style={styles.flag} />
      <AppText variant="bodyMMedium" style={styles.code}>
        +90
      </AppText>
      <ChevronDown
        size={14}
        strokeWidth={isFilled ? 2.5 : 1.5}
        color={isFilled ? colors.text : colors.textDisabled}
      />
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  box: {
    width: 120,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    paddingLeft: 15,
    paddingRight: spacing.l,
    borderWidth: 1,
    borderColor: colors.textDisabled,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
  },
  filled: { borderColor: colors.text },
  flag: { width: 21, height: 15 },
  code: { flex: 1 },
}));
