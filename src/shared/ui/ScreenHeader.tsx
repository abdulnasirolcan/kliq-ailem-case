import { useNavigation } from '@react-navigation/native';
import { Pressable, StyleSheet, View } from 'react-native';

import ArrowLeft from '@/shared/assets/icons/arrow-left.svg';
import { spacing } from '@/shared/theme';

import { AppText } from './AppText';

export function ScreenHeader({ title }: { title: string }) {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.side}>
        {navigation.canGoBack() && (
          <Pressable
            testID="back"
            accessibilityRole="button"
            accessibilityLabel="Geri"
            hitSlop={12}
            onPress={navigation.goBack}
          >
            <ArrowLeft style={styles.arrow} />
          </Pressable>
        )}
      </View>
      <AppText variant="heading5" numberOfLines={1} style={styles.title}>
        {title}
      </AppText>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    paddingHorizontal: spacing.l,
  },
  side: { width: 24, height: 24 },
  arrow: { transform: [{ rotate: '-90deg' }] },
  title: { flex: 1, textAlign: 'center' },
});
