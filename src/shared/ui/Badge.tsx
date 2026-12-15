import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/shared/theme';

import { AppText } from './AppText';

const tones = {
  new: { backgroundColor: colors.badge, color: 'text' },
  neutral: { backgroundColor: colors.disabled, color: 'textMuted' },
  error: { backgroundColor: colors.errorSoft, color: 'error' },
} as const;

export function Badge({ label, tone }: { label: string; tone: keyof typeof tones }) {
  const { backgroundColor, color } = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <AppText variant="bodyXSBold" color={color} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 4, paddingVertical: 2, borderRadius: radius.s },
});
