import { Text, type TextProps } from 'react-native';

import { type ColorName, type TypographyVariant, typography, useColors } from '@/shared/theme';

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: ColorName;
}

export function AppText({
  variant = 'bodyMRegular',
  color = 'text',
  style,
  ...props
}: AppTextProps) {
  const colors = useColors();
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...props}
      style={[typography[variant], { color: colors[color] }, style]}
    />
  );
}
