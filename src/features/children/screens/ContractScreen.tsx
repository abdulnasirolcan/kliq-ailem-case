import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { AppText, Card, ErrorState, Screen, Skeleton } from '@/shared/ui';

import { useContract } from '../api/childrenApi';
import { t } from '@/shared/i18n';

export function ContractScreen() {
  const { data, error, isFetching, refetch } = useContract();

  return (
    <Screen title={data?.title ?? t('Kliq Aile Sözleşmesi')}>
      {data ? (
        <Card testID="contract-text" style={styles.card}>
          {data.sections.map(({ title, body }) => (
            <View key={title} style={styles.section}>
              <AppText variant="bodyMBold" accessibilityRole="header">
                {title}
              </AppText>
              <AppText variant="bodyMRegular">{body}</AppText>
            </View>
          ))}
          <AppText variant="bodyXSRegular" color="textMuted">
            {data.version}
          </AppText>
        </Card>
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <Skeleton height={420} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xl },
  section: { gap: spacing.s },
});
