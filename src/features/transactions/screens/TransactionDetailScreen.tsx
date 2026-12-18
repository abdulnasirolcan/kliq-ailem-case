import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/shared/api';
import NotFound from '@/shared/assets/illustrations/not-found.svg';
import type { RootStackParamList } from '@/shared/navigation/types';
import { spacing } from '@/shared/theme';
import { AppText, Button, EmptyState, ErrorState, Screen, showToast, Skeleton } from '@/shared/ui';
import { runWithIdentity } from '@/shared/security';

import { useDecideTransactions, useTransactions } from '../api/transactionsApi';
import { isRepeatable } from '../model/filterTransactions';
import type { ApprovalDecision } from '../model/types';
import { HomeButton } from '../ui/HomeButton';
import { TransactionFooterLogos } from '../ui/TransactionFooterLogos';
import { TransactionSummaryCard } from '../ui/TransactionSummaryCard';
import { t } from '@/shared/i18n';

const getSuccessTitle = (decision: ApprovalDecision): string =>
  decision === 'APPROVE' ? t('İşlem onaylandı') : t('İşlem reddedildi');

export function TransactionDetailScreen({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParamList, 'TransactionDetail'>) {
  const { childId, childName, transactionId } = route.params;
  const { data, error, isFetching, refetch } = useTransactions(childId);
  const decide = useDecideTransactions(childId);
  const transaction = data?.items.find(({ id }) => id === transactionId);

  const confirmAndSubmit = (decision: ApprovalDecision) =>
    void runWithIdentity(t('İşlemi sonuçlandırmak için kimliğinizi doğrulayın'), () =>
      submit(decision),
    );

  const submit = (decision: ApprovalDecision) =>
    decide.mutate(
      { transactionIds: [transactionId], decision },
      {
        onSuccess: () => {
          showToast({ type: 'SUCCESS', title: getSuccessTitle(decision) });
          navigation.goBack();
        },
        onError: (cause) =>
          showToast({
            type: 'ERROR',
            title: t('İşlem sonuçlandırılamadı'),
            message: ApiError.from(cause).message,
          }),
      },
    );
  const pendingDecision = decide.isPending ? decide.variables?.decision : null;

  return (
    <Screen
      title={t('İşlem Detayı')}
      headerAction={<HomeButton />}
      footer={
        transaction?.requiresParentAction ? (
          <View style={styles.actions}>
            <Button
              testID="approve"
              title={t('Onayla')}
              loading={pendingDecision === 'APPROVE'}
              disabled={pendingDecision === 'REJECT'}
              onPress={() => confirmAndSubmit('APPROVE')}
            />
            <Button
              testID="reject"
              title={t('Reddet')}
              variant="outline"
              loading={pendingDecision === 'REJECT'}
              disabled={pendingDecision === 'APPROVE'}
              onPress={() => confirmAndSubmit('REJECT')}
            />
          </View>
        ) : (
          transaction?.status === 'COMPLETED' && (
            <View>
              <View style={styles.actions}>
                <Button
                  testID="view-receipt"
                  title={t('Dekont Görüntüle')}
                  onPress={() =>
                    navigation.navigate('Receipt', { childId, childName, transactionId })
                  }
                />
                {isRepeatable(transaction) && (
                  <Button
                    testID="repeat"
                    title={t('Tekrarla')}
                    variant="outline"
                    onPress={() =>
                      navigation.navigate('SendAllowance', { childId, amount: transaction.amount })
                    }
                  />
                )}
              </View>
              <TransactionFooterLogos channel={transaction.channel} />
            </View>
          )
        )
      }
    >
      {transaction ? (
        <TransactionSummaryCard transaction={transaction}>
          {transaction.requiresParentAction && (
            <AppText variant="bodyXSRegular" color="textMuted">
              {t(
                'Kararınız yalnızca bu işlem için geçerlidir; çocuğunuzun izin ayarları değişmez.',
              )}
            </AppText>
          )}
        </TransactionSummaryCard>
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

const styles = StyleSheet.create({
  actions: { gap: spacing.s },
});
