import type { TextStyle } from 'react-native';

export const fontFamily = {
  regular: 'Urbanist_400Regular',
  medium: 'Urbanist_500Medium',
  semiBold: 'Urbanist_600SemiBold',
  bold: 'Urbanist_700Bold',
} as const;

type Weight = keyof typeof fontFamily;

const body = (fontSize: number, weight: Weight): TextStyle => ({
  fontFamily: fontFamily[weight],
  fontSize,
  lineHeight: Math.round(fontSize * 1.2),
  letterSpacing: 0.2,
});

const heading = (fontSize: number): TextStyle => ({
  fontFamily: fontFamily.bold,
  fontSize,
  lineHeight: Math.round(fontSize * 1.4),
  letterSpacing: 0,
});

export const typography = {
  heading2: heading(40),
  heading4: heading(24),
  heading5: heading(20),
  heading6: heading(18),
  bodyXLBold: body(18, 'bold'),
  bodyLBold: body(16, 'bold'),
  bodyLRegular: body(16, 'regular'),
  bodyMBold: body(14, 'bold'),
  bodyMSemiBold: body(14, 'semiBold'),
  bodyMMedium: body(14, 'medium'),
  bodyMRegular: body(14, 'regular'),
  bodySBold: body(12, 'bold'),
  bodySSemiBold: body(12, 'semiBold'),
  bodySMedium: body(12, 'medium'),
  bodySRegular: body(12, 'regular'),
  bodyXSBold: body(10, 'bold'),
  bodyXSSemiBold: body(10, 'semiBold'),
  bodyXSMedium: body(10, 'medium'),
  bodyXSRegular: body(10, 'regular'),
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
