import { memo } from 'react';
import { Pressable, View } from 'react-native';

import { getAge } from '@/shared/lib';
import { createStyles, radius, shadows, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

import type { AvailableChild } from '../model/types';
import { ChildAvatar } from './ChildAvatar';
import { t } from '@/shared/i18n';

interface SelectableChildCardProps {
  child: AvailableChild;
  selected: boolean;
  disabled: boolean;
  onSelect: (child: AvailableChild) => void;
}

export const SelectableChildCard = memo(function SelectableChildCard({
  child,
  selected,
  disabled,
  onSelect,
}: SelectableChildCardProps) {
  const styles = useStyles();
  return (
    <Pressable
      testID={`select-${child.id}`}
      accessibilityRole="radio"
      accessibilityLabel={child.fullName}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={() => onSelect(child)}
      style={[styles.card, selected && styles.selected]}
    >
      <ChildAvatar fullName={child.fullName} avatarUrl={child.avatarUrl} />
      <View style={styles.info}>
        <AppText variant="bodyMBold" numberOfLines={1}>
          {child.fullName}
        </AppText>
        <AppText variant="bodyXSRegular" numberOfLines={1}>
          {t('{{age}} yaş · TCKN {{identityNumber}}', {
            age: getAge(child.birthDate),
            identityNumber: child.maskedIdentityNumber,
          })}
        </AppText>
      </View>
      <View style={[styles.radio, selected && styles.selectedRadio]}>
        {selected && <View style={styles.dot} />}
      </View>
    </Pressable>
  );
});

const useStyles = createStyles((colors) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 56,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    borderWidth: 1.5,
    borderColor: colors.surface,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  selected: { borderColor: colors.primary },
  info: { flex: 1, gap: spacing.xs },
  radio: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.textDisabled,
    borderRadius: 10,
  },
  selectedRadio: { borderColor: colors.primary },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
}));
