import CloseCircle from 'lucide-react-native/icons/circle-x';
import Search from 'lucide-react-native/icons/search';
import { Pressable, TextInput, View } from 'react-native';

import { createStyles, radius, spacing, typography, useColors } from '@/shared/theme';
import { t } from '@/shared/i18n';

interface SearchFieldProps {
  value: string;
  placeholder: string;
  onChange: (text: string) => void;
  testID?: string;
}

export function SearchField({ value, placeholder, onChange, testID }: SearchFieldProps) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View style={[styles.box, value !== '' && styles.filled]}>
      <Search size={20} strokeWidth={1.5} color={colors.text} />
      <TextInput
        testID={testID}
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={colors.textDisabled}
        maxFontSizeMultiplier={1.3}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        value={value}
        onChangeText={onChange}
        style={styles.input}
      />
      {value !== '' && (
        <Pressable
          testID="clear-search"
          accessibilityRole="button"
          accessibilityLabel={t('Aramayı temizle')}
          hitSlop={12}
          onPress={() => onChange('')}
        >
          <CloseCircle size={18} strokeWidth={1.5} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const { fontFamily, fontSize, letterSpacing } = typography.bodyMMedium;

const useStyles = createStyles((colors) => ({
  box: {
    flex: 1,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: colors.textDisabled,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
  },
  filled: { borderColor: colors.text },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    color: colors.text,
    fontFamily,
    fontSize,
    letterSpacing,
  },
}));
