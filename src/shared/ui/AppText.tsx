import { Text, type TextProps } from 'react-native';

import { colors, typography, type TypographyVariant } from '@/shared/theme';

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: keyof typeof colors;
}

export function AppText({
  variant = 'bodyMRegular',
  color = 'text',
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...props}
      style={[typography[variant], { color: colors[color] }, style]}
    />
  );
}
