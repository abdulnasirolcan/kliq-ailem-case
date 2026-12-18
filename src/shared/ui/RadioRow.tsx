import { Pressable, View } from 'react-native';

import { createStyles, radius, shadows, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { haptics } from './haptics';

interface RadioRowProps {
  title: string;
  description?: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
  testID?: string;
}

export function RadioRow({
  title,
  description,
  selected,
  disabled = false,
  onPress,
  testID,
}: RadioRowProps) {
  const styles = useStyles();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={description ? `${title}, ${description}` : title}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={[styles.row, selected && styles.selected]}
    >
      <View style={styles.texts}>
        <AppText variant="bodyMSemiBold" color={disabled ? 'textDisabled' : 'text'}>
          {title}
        </AppText>
        {description && (
          <AppText variant="bodyXSRegular" color="textMuted">
            {description}
          </AppText>
        )}
      </View>
      <View style={[styles.radio, selected && styles.selectedRadio]}>
        {selected && <View style={styles.dot} />}
      </View>
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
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
  texts: { flex: 1, gap: spacing.xs },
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
