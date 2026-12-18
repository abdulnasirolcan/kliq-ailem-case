import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createStyles, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

export function TabHeader({ title }: { title: string }) {
  const styles = useStyles();
  const { top } = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: top + spacing.l }]}>
      <AppText variant="heading4" color="onBrand" accessibilityRole="header">
        {title}
      </AppText>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.l,
    backgroundColor: colors.brand,
  },
}));
