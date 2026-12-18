import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import { spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { t } from '@/shared/i18n';

interface ErrorStateProps {
  error: unknown;
  onRetry: () => void;
  retrying?: boolean;
}

export function ErrorState({ error, onRetry, retrying = false }: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <AppText variant="bodyMMedium" accessibilityRole="alert" style={styles.text}>
        {ApiError.from(error).message}
      </AppText>
      <Button title={t('Tekrar Dene')} size="medium" loading={retrying} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.l, padding: spacing.xl },
  text: { textAlign: 'center' },
});
