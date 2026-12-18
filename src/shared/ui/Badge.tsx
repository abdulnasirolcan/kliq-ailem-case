import { StyleSheet, View } from 'react-native';

import { radius, type ColorName, useColors } from '@/shared/theme';

import { AppText } from './AppText';

const tones = {
  new: { background: 'badge', color: 'onPrimary' },
  neutral: { background: 'disabled', color: 'textMuted' },
  error: { background: 'errorSoft', color: 'error' },
} satisfies Record<string, { background: ColorName; color: ColorName }>;

export function Badge({ label, tone }: { label: string; tone: keyof typeof tones }) {
  const colors = useColors();
  const { background, color } = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: colors[background] }]}>
      <AppText variant="bodyXSBold" color={color} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 4, paddingVertical: 2, borderRadius: radius.s },
});
