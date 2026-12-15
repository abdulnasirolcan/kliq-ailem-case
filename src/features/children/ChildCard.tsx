import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import ChevronRight from '@/assets/icons/chevron-right.svg';
import { AppText } from '@/components/ui';
import { colors, radius, shadows, spacing } from '@/theme';
import type { RegisteredChild } from '@/types';

import { ChildAvatar } from './ChildAvatar';

interface ChildCardProps {
  child: RegisteredChild;
  onPress: (childId: string) => void;
}

export const ChildCard = memo(function ChildCard({ child, onPress }: ChildCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={child.fullName}
      onPress={() => onPress(child.id)}
      style={styles.card}
    >
      <ChildAvatar fullName={child.fullName} avatarUrl={child.avatarUrl} />
      <View style={styles.info}>
        <AppText variant="bodyMBold" numberOfLines={1}>
          {child.fullName}
        </AppText>
        <AppText variant="bodyXSRegular" numberOfLines={1}>
          {child.account?.formattedBalance ?? 'Hesap hazırlanıyor'}
        </AppText>
      </View>
      <ChevronRight />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 56,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  info: { flex: 1, gap: spacing.xs },
});
