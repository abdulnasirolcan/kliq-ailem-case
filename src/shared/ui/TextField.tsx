import { useState } from 'react';
import { TextInput, type TextInputProps, View } from 'react-native';

import { createStyles, radius, typography, useColors } from '@/shared/theme';

import { AppText } from './AppText';
import { FieldLabel } from './FieldLabel';

export type InputKind =
  'text' | 'email' | 'phone' | 'name' | 'recipientName' | 'digits' | 'decimal';

const inputKinds: Record<InputKind, TextInputProps> = {
  text: {},
  email: {
    keyboardType: 'email-address',
    inputMode: 'email',
    autoCapitalize: 'none',
    autoCorrect: false,
    autoComplete: 'email',
    textContentType: 'emailAddress',
  },
  phone: {
    keyboardType: 'phone-pad',
    inputMode: 'tel',
    autoComplete: 'tel-national',
    textContentType: 'telephoneNumber',
  },
  name: {
    autoCapitalize: 'words',
    autoCorrect: false,
    autoComplete: 'name',
    textContentType: 'name',
  },
  recipientName: {
    autoCapitalize: 'words',
    autoCorrect: false,
    autoComplete: 'off',
    textContentType: 'none',
    importantForAutofill: 'no',
  },
  digits: {
    keyboardType: 'number-pad',
    inputMode: 'numeric',
    autoCorrect: false,
    autoComplete: 'off',
    textContentType: 'none',
    importantForAutofill: 'no',
  },
  decimal: {
    keyboardType: 'decimal-pad',
    inputMode: 'decimal',
    autoCorrect: false,
    autoComplete: 'off',
    textContentType: 'none',
    importantForAutofill: 'no',
  },
};

interface TextFieldProps extends TextInputProps {
  kind?: InputKind;
  label: string;
  error?: string | null;
  prefix?: string;
  suffix?: string;
  hideLabel?: boolean;
}

export function TextField({
  label,
  error,
  prefix,
  suffix,
  hideLabel = false,
  kind = 'text',
  editable = true,
  onFocus,
  onBlur,
  ...props
}: TextFieldProps) {
  const styles = useStyles();
  const colors = useColors();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.box,
          Boolean(props.value) && styles.filled,
          isFocused && styles.focused,
          !editable && styles.readOnly,
          Boolean(error) && styles.invalid,
        ]}
      >
        {!hideLabel && <FieldLabel>{label}</FieldLabel>}
        {prefix && <AppText variant="bodyMMedium">{prefix}</AppText>}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textDisabled}
          maxFontSizeMultiplier={1.3}
          editable={editable}
          {...inputKinds[kind]}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          {...props}
          style={[styles.input, !editable && styles.mutedText]}
        />
        {suffix && <AppText variant="bodyMMedium">{suffix}</AppText>}
      </View>
      {error && (
        <AppText variant="bodyXSMedium" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
    </View>
  );
}

const { fontFamily, fontSize, letterSpacing } = typography.bodyMMedium;

const useStyles = createStyles((colors) => ({
  container: { gap: 6 },
  box: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.textDisabled,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
  },
  filled: { borderColor: colors.text },
  focused: { borderColor: colors.primary },
  readOnly: { borderColor: colors.disabled },
  invalid: { borderColor: colors.error },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    color: colors.text,
    fontFamily,
    fontSize,
    letterSpacing,
  },
  mutedText: { color: colors.textMuted },
}));
