import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.container}>
      <AppText variant="bodyMMedium" style={styles.text}>
        Bilgiler yüklenemedi. Lütfen tekrar deneyin.
      </AppText>
      <Button title="Tekrar Dene" size="medium" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.l, paddingVertical: spacing.xl },
  text: { textAlign: 'center' },
});
