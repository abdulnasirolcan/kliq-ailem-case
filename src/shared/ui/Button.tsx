import { ActivityIndicator, Pressable } from 'react-native';

import { createStyles, radius, spacing, useColors } from '@/shared/theme';

import { AppText } from './AppText';

type ButtonVariant = 'primary' | 'outline' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'large' | 'medium';
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
}

const labelColor = { primary: 'onPrimary', outline: 'text', danger: 'error' } as const;

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'large',
  disabled = false,
  loading = false,
  testID,
}: ButtonProps) {
  const styles = useStyles();
  const colors = useColors();
  const color = disabled ? 'textDisabled' : labelColor[variant];

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[size],
        styles[variant],
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[color]} />
      ) : (
        <AppText variant="bodyLBold" color={color} numberOfLines={1}>
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.m,
  },
  large: { minHeight: 53 },
  medium: { minHeight: 48 },
  primary: { backgroundColor: colors.primary },
  outline: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.text },
  danger: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.error },
  disabled: { backgroundColor: colors.disabled, borderWidth: 0 },
  pressed: { opacity: 0.8 },
}));
