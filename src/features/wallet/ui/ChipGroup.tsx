import { Pressable, ScrollView } from 'react-native';

import { createStyles, radius, spacing } from '@/shared/theme';
import { AppText, haptics } from '@/shared/ui';

interface ChipGroupProps {
  options: { id: string; fullName: string }[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}

export function ChipGroup({ options, selectedId, onSelect }: ChipGroupProps) {
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.options}
    >
      {options.map(({ id, fullName }) => {
        const isSelected = id === selectedId;
        return (
          <Pressable
            key={id}
            testID={`recipient-${id}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => {
              haptics.selection();
              onSelect(id);
            }}
            style={[styles.chip, isSelected && styles.selected]}
          >
            <AppText variant="bodyMSemiBold" numberOfLines={1}>
              {fullName}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const useStyles = createStyles((colors) => ({
  options: { gap: spacing.s },
  chip: {
    maxWidth: 240,
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.l,
    borderWidth: 1.5,
    borderColor: colors.disabled,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
}));
