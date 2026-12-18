import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { HomeButton, TransactionSummaryCard } from '@/features/transactions';
import NotFound from '@/shared/assets/illustrations/not-found.svg';
import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing } from '@/shared/theme';
import { Button, EmptyState, ErrorState, Screen, Skeleton } from '@/shared/ui';

import { useWallet } from '../api/walletApi';
import { t } from '@/shared/i18n';

export function WalletTransactionScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'WalletTransaction'>) {
  const { transactionId } = route.params;
  const { data, error, isFetching, refetch } = useWallet();
  const transaction = data?.transactions.find(({ id }) => id === transactionId);
  const recipientChildId = transaction?.recipientChildId;

  return (
    <Screen
      title={t('İşlem Detayı')}
      headerAction={<HomeButton />}
      footer={
        transaction && (
          <View style={styles.actions}>
            <Button
              testID="view-receipt"
              title={t('Dekont Görüntüle')}
              onPress={() => navigation.navigate('Receipt', { transactionId })}
            />
            {recipientChildId && (
              <Button
                testID="repeat"
                title={t('Tekrarla')}
                variant="outline"
                onPress={() =>
                  navigation.navigate('SendAllowance', {
                    childId: recipientChildId,
                    amount: Math.abs(transaction.amount),
                  })
                }
              />
            )}
          </View>
        )
      }
    >
      {transaction ? (
        <TransactionSummaryCard transaction={transaction} />
      ) : data ? (
        <EmptyState
          illustration={NotFound}
          title={t('İşlem Bulunamadı')}
          description={t('Bu işlem artık görüntülenemiyor.')}
        />
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <Skeleton height={360} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ actions: { gap: spacing.s } });
